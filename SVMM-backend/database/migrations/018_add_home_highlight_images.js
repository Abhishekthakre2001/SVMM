export async function up(connection) {
  await connection.query(`
    ALTER TABLE home_highlights
      ADD COLUMN image_url VARCHAR(255) NULL AFTER image_key
  `);
}
