
export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS jiv_bhave_jeevan_seva (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      fullname VARCHAR(120) NOT NULL,
      email VARCHAR(254) NOT NULL,
      contact VARCHAR(32) NOT NULL,
      city VARCHAR(120) NOT NULL,
      country VARCHAR(120) NOT NULL,
      comment TEXT NOT NULL,
      status ENUM('open', 'resolved') NOT NULL DEFAULT 'open',
      remark TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_jiv_bhave_jeevan_seva_status_created_at (status, created_at),
      KEY idx_jiv_bhave_jeevan_seva_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
