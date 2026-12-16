import dotenv from 'dotenv';

dotenv.config();

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const positiveInteger = (name, fallback, min, max) => {
  const raw = process.env[name] ?? String(fallback);
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}`);
  }
  return value;
};

const tokenLifetime = (name, fallback, maxSeconds) => {
  const value = process.env[name] ?? fallback;
  const match = /^([1-9]\d*)(s|m|h|d)$/.exec(value);
  const unitSeconds = { s: 1, m: 60, h: 3600, d: 86400 };
  if (!match || Number(match[1]) * unitSeconds[match[2]] > maxSeconds) {
    throw new Error(`${name} must use a supported duration and not exceed ${maxSeconds} seconds`);
  }
  return value;
};

const accessSecret = required('JWT_ACCESS_SECRET');
const refreshSecret = required('JWT_REFRESH_SECRET');
if (Buffer.byteLength(accessSecret, 'utf8') < 32 || Buffer.byteLength(refreshSecret, 'utf8') < 32) {
  throw new Error('JWT access and refresh secrets must each be at least 32 characters long');
}
if (accessSecret === refreshSecret) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different');
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be development, test, or production');
}

const logLevel = process.env.LOG_LEVEL ?? (nodeEnv === 'production' ? 'info' : 'debug');
if (!['error', 'warn', 'info', 'debug'].includes(logLevel)) {
  throw new Error('LOG_LEVEL must be error, warn, info, or debug');
}

const corsOrigins = (process.env.CORS_ORIGINS
  ?? (nodeEnv === 'production' ? '' : 'http://localhost:3000'))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
for (const origin of corsOrigins) {
  try {
    const parsedOrigin = new URL(origin);
    if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin) {
      throw new Error();
    }
  } catch {
    throw new Error(`CORS_ORIGINS contains an invalid origin: ${origin}`);
  }
}
if (nodeEnv === 'production' && (corsOrigins.length === 0 || !process.env.CORS_ORIGINS?.trim())) {
  throw new Error('Production requires an explicit CORS_ORIGINS value');
}

if (nodeEnv === 'production' && !process.env.TRUST_PROXY_HOPS?.trim()) {
  throw new Error('Production requires TRUST_PROXY_HOPS to match the verified proxy chain');
}
const trustProxyHops = positiveInteger(
  'TRUST_PROXY_HOPS',
  0,
  0,
  10,
);

const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';
if (Boolean(razorpayKeyId) !== Boolean(razorpayKeySecret)) {
  throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured together');
}
if (nodeEnv === 'production' && !razorpayWebhookSecret) {
  throw new Error('RAZORPAY_WEBHOOK_SECRET is required in production');
}
if (razorpayWebhookSecret && razorpayWebhookSecret === razorpayKeySecret) {
  throw new Error('RAZORPAY_WEBHOOK_SECRET must be different from RAZORPAY_KEY_SECRET');
}

export const environment = Object.freeze({
  nodeEnv,
  port: positiveInteger('PORT', 5000, 1, 65535),
  logLevel,
  corsOrigins,
  trustProxyHops,
  database: {
    host: required('DB_HOST'),
    port: positiveInteger('DB_PORT', 3306, 1, 65535),
    name: required('DB_NAME'),
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD ?? '',
    connectionLimit: positiveInteger('DB_CONNECTION_LIMIT', 10, 1, 100),
  },
  jwt: {
    accessSecret,
    accessExpiresIn: tokenLifetime('JWT_ACCESS_EXPIRES_IN', '15m', 86400),
    refreshSecret,
    refreshExpiresIn: tokenLifetime('JWT_REFRESH_EXPIRES_IN', '7d', 2592000),
  },
  razorpay: {
    keyId: razorpayKeyId,
    keySecret: razorpayKeySecret,
    webhookSecret: razorpayWebhookSecret,
  },
  refreshCookie: {
    name: 'svmm_refresh',
    path: '/api/v1/auth',
    sameSite: nodeEnv === 'production' ? 'none' : 'lax',
    secure: nodeEnv === 'production',
    httpOnly: true,
    maxAge: (() => {
      const value = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d';
      const match = /^([1-9]\d*)(s|m|h|d)$/.exec(value);
      const unitMs = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
      return Number(match[1]) * unitMs[match[2]];
    })(),
  },
  bcryptSaltRounds: positiveInteger('BCRYPT_SALT_ROUNDS', 12, 10, 15),
});
