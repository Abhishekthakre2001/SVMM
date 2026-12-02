export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS magazines (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      magazine_name VARCHAR(255) NOT NULL,
      pdf_file_url VARCHAR(500) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

      PRIMARY KEY (id),
      KEY idx_magazines_created_at (created_at),
      KEY idx_magazines_name (magazine_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

export async function down(connection) {
  await connection.query(`
    DROP TABLE IF EXISTS magazines
  `);
}