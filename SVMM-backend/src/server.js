import { app } from './app.js';
import { environment } from './config/environment.js';
import { pool, verifyDatabaseConnection } from './config/database.js';
import { logger } from './config/logger.js';

let server;
let shuttingDown = false;

function listen() {
  return new Promise((resolve, reject) => {
    const instance = app.listen(environment.port);
    instance.once('error', reject);
    instance.once('listening', () => {
      instance.removeListener('error', reject);
      resolve(instance);
    });
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info('Shutdown requested', { signal });
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  } finally {
    await pool.end();
  }
}

try {
  await verifyDatabaseConnection();
  server = await listen();
  logger.info('HTTP server listening', { port: environment.port, environment: environment.nodeEnv });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      shutdown(signal)
        .then(() => { process.exitCode = 0; })
        .catch((error) => {
          logger.error('Graceful shutdown failed', { code: error.code });
          process.exitCode = 1;
        });
    });
  }
} catch (error) {
  logger.error('Application startup failed', { code: error.code, name: error.name });
  await pool.end();
  process.exitCode = 1;
}
