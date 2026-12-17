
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

    const migrationDirectory = path.join(directory, 'migrations');
    const files = await fs.readdir(migrationDirectory);

    const migrations = files
      .filter(file => file.endsWith('.js'))
      .sort();

    for (const file of migrations) {
      const [applied] = await connection.execute(
        'SELECT name FROM database_migrations WHERE name = ?',
        [file]
      );

      if (applied.length > 0) {
        logger.info('Migration already applied', { migration: file });
        continue;
      }

      try {
        logger.info('Running migration', { migration: file });

        const migration = await import(
          `./migrations/${file}`
        );

        await migration.up(connection);

        await connection.execute(
          'INSERT INTO database_migrations (name) VALUES (?)',
          [file]
        );

        logger.info('Migration applied successfully', {
          migration: file
        });

      } catch (error) {
        logger.error('Migration execution failed', {
          migration: file,
          code: error.code,
          errno: error.errno,
          sqlState: error.sqlState,
          sqlMessage: error.sqlMessage,
          message: error.message
        });

        throw error;
      }
    }

    logger.info('All migrations completed successfully');

  } finally {
    connection.release();

    if (closePool) {
      await pool.end();
    }
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  runMigrations({ closePool: true }).catch(error => {
    logger.error('Database migration failed', {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage,
      message: error.message
    });

    process.exitCode = 1;
  });
}
