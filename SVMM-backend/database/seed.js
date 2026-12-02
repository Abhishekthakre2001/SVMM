import { pool, verifyDatabaseConnection } from '../src/config/database.js';
import { logger } from '../src/config/logger.js';
import { hashPassword } from '../src/utils/password.js';

async function seedAdministrator() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const supplied = [name, email, password].filter(Boolean).length;
  if (supplied === 0) {
    logger.info('No administrator seed configured; skipping');
    return;
  }
  if (supplied !== 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD to seed an administrator');
  }
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72
    || !/[a-z]/.test(password) || !/[A-Z]/.test(password)
    || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be 12-72 bytes and include upper/lowercase, a number, and a special character');
  }

  await verifyDatabaseConnection();
  const connection = await pool.getConnection();
  try {
    const passwordHash = await hashPassword(password);
    const [result] = await connection.execute(
      "INSERT IGNORE INTO users (name, email, password, role, status) VALUES (?, ?, ?, 'admin', 'active')",
      [name, email, passwordHash],
    );
    if (result.affectedRows === 0) {
      logger.warn('Administrator seed skipped because the email already exists');
    } else {
      logger.info('Initial administrator created', { userId: result.insertId });
    }
  } finally {
    connection.release();
  }
}

seedAdministrator()
  .catch((error) => {
    logger.error('Database seeding failed', { code: error.code, message: error.message });
    process.exitCode = 1;
  })
  .finally(() => pool.end());
