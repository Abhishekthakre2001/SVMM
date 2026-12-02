export async function up(connection) {
  // Keep the original migration immutable; this drops auth tables from existing installs.
  await connection.query('DROP TABLE IF EXISTS email_outbox');
  await connection.query('DROP TABLE IF EXISTS password_reset_tokens');
  await connection.query('DROP TABLE IF EXISTS refresh_tokens');
}
