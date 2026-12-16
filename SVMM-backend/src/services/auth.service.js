import crypto from 'node:crypto';
import { pool as databasePool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { models, withTransaction } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import {
  createTokenPair,
  hashToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

const publicUser = ({ password: _password, ...user }) => user;
const normalizeEmail = (email) => email.trim().toLowerCase();
let dummyPasswordHashPromise;

function getDummyPasswordHash() {
  dummyPasswordHashPromise ??= hashPassword(crypto.randomBytes(32).toString('hex'));
  return dummyPasswordHashPromise;
}

export function createAuthService({
  pool: database = databasePool,
  repository = models,
  transaction = withTransaction,
} = {}) {
  const { users, refreshTokens } = repository;

  async function issueTokens(connection, user, familyId) {
    const tokens = createTokenPair(user, familyId);
    const { exp } = verifyRefreshToken(tokens.refreshToken);
    const tokenId = await refreshTokens.create(
      connection,
      user.id,
      tokens.familyId,
      hashToken(tokens.refreshToken),
      new Date(exp * 1000),
    );
    return { ...tokens, refreshTokenId: tokenId };
  }

  return {
    async register({ name, email, password, phone = null }) {
      try {
        return await transaction(async (connection) => {
          const userId = await users.create(connection, {
            name: name.trim(),
            email: normalizeEmail(email),
            password: await hashPassword(password),
            phone: phone?.trim() || null,
          });
          const user = await users.findById(connection, userId);
          const tokens = await issueTokens(connection, user);
          return {
            user,
            ...tokens,
          };
        });
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          throw new ApiError(409, 'An account with this email already exists');
        }
        throw error;
      }
    },

    async login({ email, password }) {
      const user = await users.findByEmail(database, normalizeEmail(email));
      const passwordHash = user?.password ?? await getDummyPasswordHash();
      const passwordMatches = await comparePassword(password, passwordHash);
      if (!user || user.status !== 'active' || !passwordMatches) {
        logger.warn('Authentication failed', { reason: 'invalid_credentials' });
        throw new ApiError(401, 'Invalid email or password');
      }
      return transaction(async (connection) => ({
        user: publicUser(user),
        ...await issueTokens(connection, user),
      }));
    },

    async refresh(token) {
      let payload;
      try {
        payload = verifyRefreshToken(token);
      } catch (error) {
        const reason = !token
          ? 'missing_token'
          : error.name === 'TokenExpiredError'
            ? 'jwt_expired'
            : error.name === 'NotBeforeError'
              ? 'jwt_not_active'
              : error.name === 'JsonWebTokenError'
                ? 'invalid_jwt'
                : 'jwt_verification_failed';
        logger.warn('Refresh token rejected', {
          reason,
          tokenExpiresAt: error.expiredAt instanceof Date
            ? error.expiredAt.toISOString()
            : null,
        });
        throw new ApiError(401, 'Invalid or expired refresh token');
      }

      const result = await transaction(async (connection) => {
        const storedToken = await refreshTokens.findByHashForUpdate(connection, hashToken(token));
        if (!storedToken) {
          logger.warn('Refresh token rejected', {
            reason: 'database_record_not_found',
            tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
          });
          return null;
        }

        const storedExpiresAt = new Date(storedToken.expires_at);
        if (String(storedToken.user_id) !== payload.sub
          || storedToken.family_id !== payload.familyId) {
          logger.warn('Refresh token rejected', {
            reason: 'database_claim_mismatch',
            databaseRecordFound: true,
            tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
            databaseExpiresAt: storedExpiresAt.toISOString(),
          });
          return null;
        }

        if (storedToken.revoked_at) {
          await refreshTokens.revokeFamily(connection, storedToken.user_id, storedToken.family_id);
          logger.warn('Refresh token replay detected', {
            databaseRecordFound: true,
            tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
            databaseExpiresAt: storedExpiresAt.toISOString(),
          });
          return { replayDetected: true };
        }

        if (storedExpiresAt.getTime() <= Date.now()) {
          await refreshTokens.revoke(connection, storedToken.id);
          logger.warn('Refresh token rejected', {
            reason: 'database_record_expired',
            databaseRecordFound: true,
            tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
            databaseExpiresAt: storedExpiresAt.toISOString(),
          });
          return null;
        }

        const user = await users.findById(connection, payload.sub);
        if (!user || user.status !== 'active') {
          await refreshTokens.revokeFamily(connection, storedToken.user_id, storedToken.family_id);
          logger.warn('Refresh token rejected', {
            reason: 'user_missing_or_inactive',
            databaseRecordFound: true,
            tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
            databaseExpiresAt: storedExpiresAt.toISOString(),
          });
          return null;
        }

        const tokens = await issueTokens(connection, user, storedToken.family_id);
        await refreshTokens.revoke(connection, storedToken.id, tokens.refreshTokenId);
        logger.info('Refresh token rotated', {
          databaseRecordFound: true,
          tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
          databaseExpiresAt: storedExpiresAt.toISOString(),
        });
        return { user, ...tokens };
      });

      if (!result || result.replayDetected) {
        throw new ApiError(401, 'Invalid, expired, or revoked refresh token');
      }
      return {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      };
    },

    async logout(token) {
      if (!token) return;
      await transaction((connection) =>
        refreshTokens.revokeOneByHash(connection, hashToken(token)));
    },

    async profile(userId) {
      const user = await users.findById(database, userId);
      if (!user || user.status !== 'active') throw new ApiError(404, 'User not found');
      return user;
    },

    async changePassword(userId, { currentPassword, password }) {
      await transaction(async (connection) => {
        const user = await users.findByIdForAuth(connection, userId);
        if (!user || !(await comparePassword(currentPassword, user.password))) {
          throw new ApiError(400, 'Current password is incorrect');
        }
        await users.updatePassword(connection, userId, await hashPassword(password));
        await refreshTokens.revokeAllForUser(connection, userId);
      });
    },
  };
}

export const authService = createAuthService();
