export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS image_gallery (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      category_id BIGINT UNSIGNED NOT NULL,
      ititle VARCHAR(255) NOT NULL,
      image VARCHAR(500) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_image_gallery_category_created (category_id, created_at),
      KEY idx_image_gallery_created_at (created_at),
      CONSTRAINT fk_image_gallery_category
        FOREIGN KEY (category_id) REFERENCES gallery_categories (id)
        ON UPDATE RESTRICT ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
