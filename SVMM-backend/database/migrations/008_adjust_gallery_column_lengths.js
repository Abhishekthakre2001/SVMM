export async function up(connection) {
  const [rows] = await connection.execute(
    'SELECT COUNT(*) AS total FROM gallery_categories WHERE CHAR_LENGTH(name) > 100',
  );
  if (Number(rows[0].total) > 0) {
    throw new Error('Gallery category names longer than 100 characters must be shortened before migrating');
  }

  await connection.query(
    'ALTER TABLE gallery_categories MODIFY COLUMN name VARCHAR(100) NOT NULL',
  );
  await connection.query(
    'ALTER TABLE image_gallery MODIFY COLUMN image VARCHAR(500) NOT NULL',
  );
}
