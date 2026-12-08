export async function up(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS home_highlights (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      title VARCHAR(180) NOT NULL,
      description VARCHAR(500) NOT NULL,
      image_key ENUM('hospital-1', 'hospital-2', 'hospital-3') NOT NULL DEFAULT 'hospital-1',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_home_highlights_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await connection.execute(
    `INSERT INTO home_highlights (title, description, image_key)
     SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM home_highlights)`,
    [
      'World-class cardiac care unit',
      'A cardiac care unit with BiPAP and ventilator support, serving patients across central India.',
      'hospital-1',
    ],
  );
  await connection.execute(
    `INSERT INTO home_highlights (title, description, image_key)
     SELECT ?, ?, ? WHERE NOT EXISTS (
       SELECT 1 FROM home_highlights WHERE image_key = ?
     )`,
    [
      'Diagnostics and ambulance, around the clock',
      'Pathology, radiology and ambulance services are available every hour of every day.',
      'hospital-2',
      'hospital-2',
    ],
  );
  await connection.execute(
    `INSERT INTO home_highlights (title, description, image_key)
     SELECT ?, ?, ? WHERE NOT EXISTS (
       SELECT 1 FROM home_highlights WHERE image_key = ?
     )`,
    [
      'Growing into a 350-bed hospital',
      'Our vision adds super specialty wings in neuro surgery, cardiac surgery and a National Sports Injury Centre.',
      'hospital-3',
      'hospital-3',
    ],
  );
}
