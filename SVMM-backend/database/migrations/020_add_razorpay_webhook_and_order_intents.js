export async function up(connection) {
  await connection.query(`
    ALTER TABLE donations
      MODIFY razorpay_order_id VARCHAR(64) NULL,
      ADD COLUMN order_receipt VARCHAR(40) NULL,
      ADD COLUMN idempotency_key_hash CHAR(64) NULL,
      ADD COLUMN order_creation_status
        ENUM('pending', 'creating', 'created') NOT NULL DEFAULT 'created',
      ADD UNIQUE KEY uq_donations_order_receipt (order_receipt),
      ADD UNIQUE KEY uq_donations_idempotency_key_hash (idempotency_key_hash)
  `);

  await connection.query(`
    CREATE TABLE razorpay_webhook_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      event_id VARCHAR(128) NOT NULL,
      event_type VARCHAR(100) NOT NULL,
      processing_status ENUM('processing', 'processed') NOT NULL DEFAULT 'processing',
      received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      processed_at TIMESTAMP NULL DEFAULT NULL,
      PRIMARY KEY (id),
      UNIQUE KEY uq_razorpay_webhook_event_id (event_id),
      KEY idx_razorpay_webhook_status_received (processing_status, received_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
