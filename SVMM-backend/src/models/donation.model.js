import { pool as databasePool } from '../config/database.js';
import { logger } from '../config/logger.js';

const columns = `
  id, donor_name, email, mobile, CONCAT('XXXXX', RIGHT(pan, 5)) AS pan,
  purpose, amount_paise, currency, razorpay_order_id, razorpay_payment_id,
  payment_status, created_at, updated_at
`;

const intentColumns = `
  id, donor_name, email, mobile, pan, purpose, amount_paise, currency,
  order_receipt, razorpay_order_id, razorpay_payment_id, payment_status,
  order_creation_status, idempotency_key_hash
`;

async function transaction(database, work) {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      logger.error('Donation transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}

async function findIntent(connection, id) {
  const [rows] = await connection.execute(
    `SELECT ${intentColumns} FROM donations WHERE id = ? LIMIT 1 FOR UPDATE`,
    [id],
  );
  return rows[0] ?? null;
}

async function confirmCapturedPaymentInTransaction(connection, { orderId, paymentId }) {
  const [rows] = await connection.execute(
    `SELECT id, payment_status, razorpay_payment_id
     FROM donations WHERE razorpay_order_id = ? LIMIT 1 FOR UPDATE`,
    [orderId],
  );
  const donation = rows[0];
  if (!donation) return { status: 'not_found' };
  if (donation.payment_status === 'paid') {
    return donation.razorpay_payment_id === paymentId
      ? { status: 'paid', donationId: String(donation.id) }
      : { status: 'conflict' };
  }

  const [result] = await connection.execute(
    `UPDATE donations
     SET payment_status = 'paid', razorpay_payment_id = ?
     WHERE id = ? AND payment_status = 'pending' AND razorpay_payment_id IS NULL`,
    [paymentId, donation.id],
  );
  if (result.affectedRows === 1) {
    return { status: 'paid', donationId: String(donation.id) };
  }

  const latest = await findIntent(connection, donation.id);
  if (
    latest?.payment_status === 'paid'
    && latest.razorpay_payment_id === paymentId
  ) {
    return { status: 'paid', donationId: String(latest.id) };
  }
  return { status: 'conflict' };
}

export function createDonationModel() {
  return {
    async createIntent(database = databasePool, intent) {
      try {
        const [result] = await database.execute(
          `INSERT INTO donations
            (donor_name, email, mobile, pan, purpose, amount_paise, currency,
             order_receipt, idempotency_key_hash, order_creation_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
          [
            intent.name,
            intent.email,
            intent.mobile,
            intent.pan,
            intent.purpose,
            intent.amountPaise,
            intent.currency,
            intent.receipt,
            intent.idempotencyKeyHash,
          ],
        );
        return {
          id: String(result.insertId),
          ...intent,
          razorpay_order_id: null,
          order_creation_status: 'pending',
          reused: false,
        };
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY' || !intent.idempotencyKeyHash) throw error;
        const [rows] = await database.execute(
          `SELECT ${intentColumns}
           FROM donations WHERE idempotency_key_hash = ? LIMIT 1`,
          [intent.idempotencyKeyHash],
        );
        if (!rows[0]) throw error;
        return { ...rows[0], reused: true };
      }
    },

    async claimOrderCreation(database = databasePool, id) {
      return transaction(database, async (connection) => {
        const intent = await findIntent(connection, id);
        if (!intent) return null;
        if (intent.razorpay_order_id) {
          return { intent, claimed: false };
        }
        if (intent.order_creation_status === 'pending') {
          await connection.execute(
            `UPDATE donations SET order_creation_status = 'creating'
             WHERE id = ? AND order_creation_status = 'pending'`,
            [id],
          );
          return {
            intent: { ...intent, order_creation_status: 'creating' },
            claimed: true,
          };
        }
        return { intent, claimed: false };
      });
    },

    async attachOrder(database = databasePool, id, orderId) {
      return transaction(database, async (connection) => {
        const intent = await findIntent(connection, id);
        if (!intent) return false;
        if (intent.razorpay_order_id) return intent.razorpay_order_id === orderId;
        const [result] = await connection.execute(
          `UPDATE donations
           SET razorpay_order_id = ?, order_creation_status = 'created'
           WHERE id = ? AND razorpay_order_id IS NULL
             AND order_creation_status = 'creating'`,
          [orderId, id],
        );
        return result.affectedRows === 1;
      });
    },

    async resetOrderCreation(database = databasePool, id) {
      await database.execute(
        `UPDATE donations SET order_creation_status = 'pending'
         WHERE id = ? AND razorpay_order_id IS NULL
           AND order_creation_status = 'creating'`,
        [id],
      );
    },

    async findById(database = databasePool, id) {
      const [rows] = await database.execute(
        `SELECT id, amount_paise, currency, razorpay_order_id, razorpay_payment_id,
                payment_status
         FROM donations WHERE id = ? LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    },

    async findByOrderId(database = databasePool, orderId) {
      const [rows] = await database.execute(
        `SELECT id, amount_paise, currency, razorpay_order_id, razorpay_payment_id,
                payment_status
         FROM donations WHERE razorpay_order_id = ? LIMIT 1`,
        [orderId],
      );
      return rows[0] ?? null;
    },

    async confirmCapturedPayment(database = databasePool, fields) {
      return transaction(database, (connection) =>
        confirmCapturedPaymentInTransaction(connection, fields));
    },

    async confirmCapturedPaymentInTransaction(connection, fields) {
      return confirmCapturedPaymentInTransaction(connection, fields);
    },

    async withWebhookEvent(database = databasePool, { eventId, eventType }, work) {
      return transaction(database, async (connection) => {
        try {
          await connection.execute(
            `INSERT INTO razorpay_webhook_events
              (event_id, event_type, processing_status)
             VALUES (?, ?, 'processing')`,
            [eventId, eventType],
          );
        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') throw error;
          const [rows] = await connection.execute(
            `SELECT processing_status FROM razorpay_webhook_events
             WHERE event_id = ? LIMIT 1 FOR UPDATE`,
            [eventId],
          );
          if (!rows[0]) throw error;
          if (rows[0].processing_status === 'processed') {
            return { duplicate: true, result: null };
          }
          await connection.execute(
            `UPDATE razorpay_webhook_events
             SET event_type = ?, processing_status = 'processing', processed_at = NULL
             WHERE event_id = ?`,
            [eventType, eventId],
          );
        }

        const workResult = await work(connection);
        const [eventUpdate] = await connection.execute(
          `UPDATE razorpay_webhook_events
           SET processing_status = 'processed', processed_at = CURRENT_TIMESTAMP
           WHERE event_id = ? AND processing_status = 'processing'`,
          [eventId],
        );
        if (eventUpdate.affectedRows !== 1) {
          throw new Error('Razorpay webhook event state could not be finalized');
        }
        return { duplicate: false, result: workResult };
      });
    },

    async list(database = databasePool, { limit, offset, search, status }) {
      const conditions = [];
      const values = [];
      if (status) {
        conditions.push('payment_status = ?');
        values.push(status);
      }
      if (search) {
        conditions.push(`(
          donor_name LIKE ? OR email LIKE ? OR mobile LIKE ? OR purpose LIKE ?
          OR razorpay_order_id LIKE ? OR razorpay_payment_id LIKE ?
        )`);
        const pattern = `%${search}%`;
        values.push(pattern, pattern, pattern, pattern, pattern, pattern);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const [rows] = await database.execute(
        `SELECT ${columns} FROM donations ${where}
         ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [...values, limit, offset],
      );
      const [countRows] = await database.execute(
        `SELECT COUNT(*) AS total FROM donations ${where}`,
        values,
      );
      return { rows, total: Number(countRows[0].total) };
    },
  };
}

export const donationModel = createDonationModel();
