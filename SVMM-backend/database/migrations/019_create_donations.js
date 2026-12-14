export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS donations (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      donor_name VARCHAR(120) NOT NULL,
      email VARCHAR(254) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      pan CHAR(10) NOT NULL,
      purpose VARCHAR(250) NOT NULL,
      amount_paise BIGINT UNSIGNED NOT NULL,
      currency CHAR(3) NOT NULL DEFAULT 'INR',
      razorpay_order_id VARCHAR(64) NOT NULL,
      razorpay_payment_id VARCHAR(64) NULL,
      payment_status ENUM('pending', 'paid') NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_donations_razorpay_order_id (razorpay_order_id),
      UNIQUE KEY uq_donations_razorpay_payment_id (razorpay_payment_id),
      KEY idx_donations_status_created_at (payment_status, created_at),
      KEY idx_donations_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
