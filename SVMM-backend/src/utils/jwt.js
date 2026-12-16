import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { environment } from '../config/environment.js';

export function createTokenPair(user, familyId = crypto.randomUUID()) {
  const subject = String(user.id);
  const accessToken = jwt.sign(
    { role: user.role, type: 'access' },
    environment.jwt.accessSecret,
    {
      subject,
      expiresIn: environment.jwt.accessExpiresIn,
      algorithm: 'HS256',
    },
  );
  const refreshToken = jwt.sign(
    { type: 'refresh', familyId },
    environment.jwt.refreshSecret,
    {
      subject,
      jwtid: crypto.randomUUID(),
      expiresIn: environment.jwt.refreshExpiresIn,
      algorithm: 'HS256',
    },
  );
  return { accessToken, refreshToken, familyId };
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, environment.jwt.refreshSecret, {
    algorithms: ['HS256'],
  });
  if (payload.type !== 'refresh' || typeof payload.sub !== 'string'
    || typeof payload.familyId !== 'string' || typeof payload.exp !== 'number') {
    throw new jwt.JsonWebTokenError('Invalid refresh token');
  }
  return payload;
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, environment.jwt.accessSecret, {
    algorithms: ['HS256'],
  });
  if (payload.type !== 'access' || typeof payload.sub !== 'string') {
    throw new jwt.JsonWebTokenError('Invalid access token');
  }
  return payload;
}
