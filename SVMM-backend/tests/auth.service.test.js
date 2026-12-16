import { describe, expect, it, jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import { environment } from '../src/config/environment.js';
import { createAuthService } from '../src/services/auth.service.js';
import { createTokenPair, hashToken, verifyRefreshToken } from '../src/utils/jwt.js';

const user = {
  id: '42',
  role: 'admin',
  status: 'active',
};

function createService(token, { revokedAt = null, expiresAt } = {}) {
  const payload = jwt.decode(token);
  const records = [{
    id: 1,
    user_id: user.id,
    family_id: payload.familyId,
    token_hash: hashToken(token),
    expires_at: expiresAt ?? new Date(payload.exp * 1000),
    revoked_at: revokedAt,
  }];
  const refreshTokens = {
    create: jest.fn(async (_connection, userId, familyId, tokenHash, tokenExpiresAt) => {
      const id = records.length + 1;
      records.push({
        id,
        user_id: userId,
        family_id: familyId,
        token_hash: tokenHash,
        expires_at: tokenExpiresAt,
        revoked_at: null,
      });
      return id;
    }),
    findByHashForUpdate: jest.fn(async (_connection, tokenHash) =>
      records.find((record) => record.token_hash === tokenHash) ?? null),
    revoke: jest.fn(async (_connection, id, replacedBy = null) => {
      const record = records.find((entry) => entry.id === id);
      if (record && !record.revoked_at) {
        record.revoked_at = new Date();
        record.replaced_by = replacedBy;
      }
    }),
    revokeFamily: jest.fn(async (_connection, userId, familyId) => {
      for (const record of records) {
        if (String(record.user_id) === String(userId)
          && record.family_id === familyId
          && !record.revoked_at) {
          record.revoked_at = new Date();
        }
      }
    }),
  };
  const users = { findById: jest.fn().mockResolvedValue(user) };
  const service = createAuthService({
    pool: {},
    repository: { users, refreshTokens },
    transaction: (work) => work({}),
  });

  return { service, refreshTokens, records, users };
}

describe('refresh token service', () => {
  it('validates the stored hash and rotates a valid refresh token', async () => {
    const { refreshToken } = createTokenPair(user);
    const { service, refreshTokens, records } = createService(refreshToken);

    const session = await service.refresh(refreshToken);

    expect(session.user).toEqual(user);
    expect(session.accessToken).toEqual(expect.any(String));
    expect(session.refreshToken).toEqual(expect.any(String));
    expect(refreshTokens.findByHashForUpdate).toHaveBeenCalledWith(
      {},
      hashToken(refreshToken),
    );
    expect(records[0].revoked_at).toBeInstanceOf(Date);
    expect(records[0].replaced_by).toBe(2);
    expect(records[1].token_hash).toBe(hashToken(session.refreshToken));
  });

  it('rejects a missing cookie before querying the token database', async () => {
    const { refreshToken } = createTokenPair(user);
    const { service, refreshTokens } = createService(refreshToken);

    await expect(service.refresh(undefined)).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid or expired refresh token',
    });
    expect(refreshTokens.findByHashForUpdate).not.toHaveBeenCalled();
  });

  it('rejects an expired JWT before querying the token database', async () => {
    const refreshToken = jwt.sign(
      { type: 'refresh', familyId: 'expired-family' },
      environment.jwt.refreshSecret,
      { subject: user.id, expiresIn: -1, algorithm: 'HS256' },
    );
    const { service, refreshTokens } = createService(refreshToken);

    await expect(service.refresh(refreshToken)).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid or expired refresh token',
    });
    expect(refreshTokens.findByHashForUpdate).not.toHaveBeenCalled();
  });

  it('rejects a revoked token and preserves token-family replay detection', async () => {
    const { refreshToken } = createTokenPair(user);
    const { service, refreshTokens } = createService(refreshToken, {
      revokedAt: new Date(),
    });

    await expect(service.refresh(refreshToken)).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid, expired, or revoked refresh token',
    });
    expect(refreshTokens.revokeFamily).toHaveBeenCalledWith(
      {},
      user.id,
      verifyRefreshToken(refreshToken).familyId,
    );
  });

  it('rejects a valid JWT whose hash has no database record', async () => {
    const { refreshToken } = createTokenPair(user);
    const { service, refreshTokens } = createService(refreshToken);
    refreshTokens.findByHashForUpdate.mockResolvedValue(null);

    await expect(service.refresh(refreshToken)).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid, expired, or revoked refresh token',
    });
  });
});
