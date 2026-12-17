
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function up(connection) {
  const sqlFilePath = path.join(__dirname, "districts.sql");

  const sql = fs.readFileSync(sqlFilePath, "utf8");

  // Execute SQL file
  const statements = sql
    .split(";")
    .map(statement => statement.trim())
    .filter(statement => statement.length > 0);

  for (const statement of statements) {
    await connection.query(statement);
  }
}

export async function down(connection) {
  await connection.query("DROP TABLE IF EXISTS districts");
}
