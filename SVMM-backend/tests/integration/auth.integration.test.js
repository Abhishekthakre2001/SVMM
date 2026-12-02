import crypto from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { runMigrations } from '../../database/migrate.js';
import { environment } from '../../src/config/environment.js';
import { pool, verifyDatabaseConnection } from '../../src/config/database.js';
import { app } from '../../src/app.js';
import { hashToken } from '../../src/utils/jwt.js';

const email = `integration-${crypto.randomUUID()}@example.com`;
const initialPassword = 'Integration!Password123';
const changedPassword = 'Changed!Password456';
let userId;
let accessToken;
let refreshCookie;

describe('MySQL authentication integration', () => {
  beforeAll(async () => {
    if (environment.database.name !== 'svmm_test') {
      throw new Error('Integration tests require DB_NAME=svmm_test');
    }
    await verifyDatabaseConnection();
    await runMigrations();
  });

  afterAll(async () => {
    if (userId) await pool.execute('DELETE FROM users WHERE id = ?', [userId]);
    await pool.end();
  });

  it('migrates token storage and supports rotating cookie-based authentication', async () => {
    const [removedTables] = await pool.execute(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('password_reset_tokens', 'email_outbox')`,
      [environment.database.name],
    );
    expect(removedTables).toHaveLength(0);

    const [refreshTables] = await pool.execute(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'refresh_tokens'`,
      [environment.database.name],
    );
    expect(refreshTables).toHaveLength(1);

    const registration = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Integration User', email, password: initialPassword });
    expect(registration.status).toBe(201);
    expect(registration.body.data.user.password).toBeUndefined();
    expect(registration.body.data.refreshToken).toBeUndefined();
    expect(registration.headers['set-cookie'][0]).toContain('HttpOnly');
    userId = registration.body.data.user.id;
    accessToken = registration.body.data.accessToken;
    refreshCookie = registration.headers['set-cookie'][0].split(';')[0];
    const initialRefreshToken = refreshCookie.slice(`${environment.refreshCookie.name}=`.length);

    const [storedUsers] = await pool.execute('SELECT password FROM users WHERE id = ?', [userId]);
    expect(await bcrypt.compare(initialPassword, storedUsers[0].password)).toBe(true);
    const [storedRefreshTokens] = await pool.execute(
      'SELECT token_hash, revoked_at FROM refresh_tokens WHERE user_id = ?',
      [userId],
    );
    expect(storedRefreshTokens).toHaveLength(1);
    expect(storedRefreshTokens[0].token_hash).toBe(hashToken(initialRefreshToken));
    expect(storedRefreshTokens[0].revoked_at).toBeNull();

    const duplicate = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Integration User', email, password: initialPassword });
    expect(duplicate.status).toBe(409);

    const profile = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(profile.status).toBe(200);
    expect(profile.body.data.email).toBe(email);

    const rotation = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', refreshCookie)
      .send({});
    expect(rotation.status).toBe(200);
    expect(rotation.body.data.refreshToken).toBeUndefined();
    expect(rotation.headers['set-cookie'][0]).toContain('HttpOnly');
    const rotatedCookie = rotation.headers['set-cookie'][0].split(';')[0];
    const [rotatedTokens] = await pool.execute(
      'SELECT token_hash, revoked_at FROM refresh_tokens WHERE user_id = ? ORDER BY id',
      [userId],
    );
    expect(rotatedTokens).toHaveLength(2);
    expect(rotatedTokens[0].revoked_at).not.toBeNull();
    expect(rotatedTokens[1].token_hash).toBe(
      hashToken(rotatedCookie.slice(`${environment.refreshCookie.name}=`.length)),
    );

    const replay = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', refreshCookie)
      .send({});
    expect(replay.status).toBe(401);
    const [familyTokens] = await pool.execute(
      'SELECT revoked_at FROM refresh_tokens WHERE user_id = ?',
      [userId],
    );
    expect(familyTokens.every((token) => token.revoked_at !== null)).toBe(true);

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password: initialPassword });
    expect(login.status).toBe(200);
    accessToken = login.body.data.accessToken;
    refreshCookie = login.headers['set-cookie'][0].split(';')[0];

    const change = await request(app)
      .patch('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', refreshCookie)
      .send({ currentPassword: initialPassword, password: changedPassword });
    expect(change.status).toBe(200);
    expect(change.headers['set-cookie'][0]).toContain('svmm_refresh=;');

    const oldPasswordLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password: initialPassword });
    expect(oldPasswordLogin.status).toBe(401);

    const newPasswordLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password: changedPassword });
    expect(newPasswordLogin.status).toBe(200);
    expect(newPasswordLogin.body.data.refreshToken).toBeUndefined();

    const logoutCookie = newPasswordLogin.headers['set-cookie'][0].split(';')[0];
    const logout = await request(app)
      .post('/api/v1/auth/logout')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', logoutCookie)
      .send({});
    expect(logout.status).toBe(200);
    expect(logout.headers['set-cookie'][0]).toContain('svmm_refresh=;');
  });
});
