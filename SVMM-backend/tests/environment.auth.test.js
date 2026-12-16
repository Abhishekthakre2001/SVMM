import { spawnSync } from 'node:child_process';
import { describe, expect, it } from '@jest/globals';

function loadProductionEnvironment(overrides = {}) {
  const result = spawnSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import request from 'supertest';
       import { environment } from './src/config/environment.js';
       import { createApp } from './src/app.js';
       const app = createApp();
       const allowedPreflight = await request(app)
         .options('/api/v1/auth/refresh-token')
         .set('Origin', 'https://admin.example')
         .set('Access-Control-Request-Method', 'POST');
       const deniedPreflight = await request(app)
         .options('/api/v1/auth/refresh-token')
         .set('Origin', 'https://untrusted.example')
         .set('Access-Control-Request-Method', 'POST');
       console.log(JSON.stringify({
         corsOrigins: environment.corsOrigins,
         trustProxyHops: environment.trustProxyHops,
         appTrustProxy: app.get('trust proxy'),
         refreshCookie: environment.refreshCookie,
         allowedPreflight: {
           status: allowedPreflight.status,
           origin: allowedPreflight.headers['access-control-allow-origin'],
           credentials: allowedPreflight.headers['access-control-allow-credentials'],
         },
         deniedPreflight: {
           status: deniedPreflight.status,
           origin: deniedPreflight.headers['access-control-allow-origin'],
         },
       }));`,
    ],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_ENV: 'production',
        CORS_ORIGINS: 'https://admin.example',
        TRUST_PROXY_HOPS: '1',
        JWT_ACCESS_SECRET: 'a'.repeat(48),
        JWT_REFRESH_SECRET: 'b'.repeat(48),
        RAZORPAY_WEBHOOK_SECRET: 'w'.repeat(48),
        ...overrides,
      },
    },
  );
  return result;
}

describe('production authentication environment', () => {
  it('uses the exact configured origin and secure cross-site cookie settings', () => {
    const result = loadProductionEnvironment();

    expect(result.status).toBe(0);
    const configuration = JSON.parse(result.stdout.trim().split(/\r?\n/).pop());
    expect(configuration.corsOrigins).toEqual(['https://admin.example']);
    expect(configuration.trustProxyHops).toBe(1);
    expect(configuration.appTrustProxy).toBe(1);
    expect(configuration.refreshCookie).toMatchObject({
      name: 'svmm_refresh',
      path: '/api/v1/auth',
      sameSite: 'none',
      secure: true,
      httpOnly: true,
    });
    expect(configuration.allowedPreflight).toEqual({
      status: 204,
      origin: 'https://admin.example',
      credentials: 'true',
    });
    expect(configuration.deniedPreflight.status).toBe(403);
    expect(configuration.deniedPreflight.origin).toBeUndefined();
  });

  it('fails startup when production CORS origins are not explicitly configured', () => {
    const result = loadProductionEnvironment({ CORS_ORIGINS: '' });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Production requires an explicit CORS_ORIGINS value');
  });

  it('fails startup when the production proxy hop count is not configured', () => {
    const result = loadProductionEnvironment({ TRUST_PROXY_HOPS: '' });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      'Production requires TRUST_PROXY_HOPS to match the verified proxy chain',
    );
  });
});
