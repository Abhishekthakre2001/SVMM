import mysql from 'mysql2/promise';
import { environment } from './environment.js';
import { logger } from './logger.js';

// export const pool = mysql.createPool({
//   host: environment.database.host,
//   port: environment.database.port,
//   database: environment.database.name,
//   user: environment.database.user,
//   password: environment.database.password,
//   waitForConnections: true,
//   connectionLimit: environment.database.connectionLimit,
//   queueLimit: 0,
//   charset: 'utf8mb4',
//   timezone: 'Z',
//   supportBigNumbers: true,
//   bigNumberStrings: true,
//   enableKeepAlive: true,
// });
export const pool = mysql.createPool({
  host: environment.database.host,
  port: environment.database.port,
  database: environment.database.name,
  user: environment.database.user,
  password: environment.database.password,
  waitForConnections: true,
  connectionLimit: environment.database.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: 'Z',
  supportBigNumbers: true,
  bigNumberStrings: true,
  enableKeepAlive: true,
  allowPublicKeyRetrieval: true,
});

export async function verifyDatabaseConnection() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.ping();
    logger.info('Database connection established');
  } catch (error) {
    logger.error('Database connection failed', { code: error.code });
    throw error;
  } finally {
    connection?.release();
  }
}
