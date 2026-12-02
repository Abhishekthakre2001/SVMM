import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, verifyDatabaseConnection } from '../src/config/database.js';
import { logger } from '../src/config/logger.js';

const directory = path.dirname(fileURLToPath(import.meta.url));

export async function runMigrations({ closePool = false } = {}) {
  await verifyDatabaseConnection();
  const connection = await pool.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS database_migrations (
        name VARCHAR(255) NOT NULL PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    const files = await fs.readdir(path.join(directory, 'migrations'));
    for (const file of files.filter((name) => name.endsWith('.js')).sort()) {
      const [applied] = await connection.execute(
        'SELECT name FROM database_migrations WHERE name = ?',
        [file],
      );
      if (applied.length > 0) continue;

      const migration = await import(`./migrations/${file}`);
      await migration.up(connection);
      await connection.execute('INSERT INTO database_migrations (name) VALUES (?)', [file]);
      logger.info('Database migration applied', { migration: file });
    }
  } finally {
    connection.release();
    if (closePool) await pool.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runMigrations({ closePool: true }).catch((error) => {
    logger.error('Database migration failed', { code: error.code, name: error.name });
    process.exitCode = 1;
  });
}
