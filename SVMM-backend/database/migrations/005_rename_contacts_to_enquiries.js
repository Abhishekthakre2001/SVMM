export async function up(connection) {
  const [rows] = await connection.query(`
    SELECT TABLE_NAME
    FROM information_schema.tables
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME IN ('contacts', 'enquiries')
  `);
  const tables = new Set(rows.map(({ TABLE_NAME }) => TABLE_NAME));

  if (tables.has('contacts') && tables.has('enquiries')) {
    throw new Error('Both contacts and enquiries tables exist; resolve the duplicate tables before migrating');
  }
  if (tables.has('contacts')) {
    await connection.query('RENAME TABLE contacts TO enquiries');
    return;
  }
  if (!tables.has('enquiries')) {
    await connection.query(`
      CREATE TABLE enquiries (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(254) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('open', 'resolved') NOT NULL DEFAULT 'open',
        remark TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_enquiries_status_created_at (status, created_at),
        KEY idx_enquiries_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }
}
