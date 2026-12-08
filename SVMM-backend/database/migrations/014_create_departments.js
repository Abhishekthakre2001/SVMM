export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS departments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      department VARCHAR(150) NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_departments_department (department),
      KEY idx_departments_active_id (is_active, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
