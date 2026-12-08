export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      department_id BIGINT UNSIGNED NOT NULL,
      doctorname VARCHAR(150) NOT NULL,
      degree VARCHAR(150) NOT NULL,
      profile_image VARCHAR(500) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_doctors_department_id (department_id),
      KEY idx_doctors_active_id (is_active, id),
      CONSTRAINT fk_doctors_department
        FOREIGN KEY (department_id) REFERENCES departments (id)
        ON UPDATE CASCADE ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
