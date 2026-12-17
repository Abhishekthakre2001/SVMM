export async function up(connection) {
  await connection.query(`
    ALTER TABLE donations
      ADD COLUMN date_of_birth DATE NULL,
      ADD COLUMN country_id BIGINT UNSIGNED NOT NULL DEFAULT 1,
      ADD COLUMN state_id BIGINT UNSIGNED NULL,
      ADD COLUMN district_id BIGINT UNSIGNED NULL,
      ADD COLUMN street VARCHAR(255) NULL,
      ADD COLUMN pin_code VARCHAR(10) NULL
  `);
}
