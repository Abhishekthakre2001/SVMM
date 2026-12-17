
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));

export async function up(connection) {
  const sqlPath = path.join(directory, 'districts.sql');
  const sql = await fs.readFile(sqlPath, 'utf8');

  await connection.query(sql);

  console.log('Districts imported successfully');
}

export async function down(connection) {
  await connection.query('DROP TABLE IF EXISTS districts');
}
