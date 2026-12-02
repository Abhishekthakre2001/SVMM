export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS financial_reports (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      report_type ENUM('audit', 'annual') NOT NULL,
      title VARCHAR(255) NOT NULL,
      file_url VARCHAR(500) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_financial_reports_type_created (report_type, created_at, id),
      KEY idx_financial_reports_title (title)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

export async function down(connection) {
  await connection.query('DROP TABLE IF EXISTS financial_reports');
}
