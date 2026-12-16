# Authentication Flow and Migration Guide

## Browser authentication flow

The API uses a short-lived access JWT and a rotating refresh JWT. The access token is returned in JSON; the refresh token is only delivered in an HttpOnly cookie and is never returned in JSON or stored raw in MySQL.

```mermaid
sequenceDiagram
    participant Browser
    participant API
    participant MySQL

    Browser->>API: POST /auth/login (credentials)
    API->>MySQL: Find active user and compare bcrypt hash
    API->>MySQL: Store SHA-256 hash of refresh JWT
    API-->>Browser: Access JWT in JSON + refresh JWT in HttpOnly cookie
    Browser->>API: Protected request with Bearer access JWT
    API->>API: Verify signature, token type and expiry
    API->>MySQL: Confirm user is active
    API-->>Browser: Protected response
    Browser->>API: POST /auth/refresh-token (cookie + trusted Origin)
    API->>MySQL: Lock, validate, rotate and revoke old token
    API-->>Browser: New access JWT + replacement HttpOnly cookie
    Browser->>API: POST /auth/logout (cookie + trusted Origin)
    API->>MySQL: Revoke current refresh-token hash
    API-->>Browser: Clear HttpOnly cookie
```

### Steps

1. **Register or login.** `POST /api/v1/auth/register` and `POST /api/v1/auth/login` return `{ user, accessToken }`. They set `svmm_refresh` as a host-only HttpOnly cookie. The cookie has `Path=/api/v1/auth`, `SameSite=Lax` outside production, and `SameSite=None; Secure` in production for cross-site deployments. Its `Max-Age` matches `JWT_REFRESH_EXPIRES_IN`; no `Domain` attribute is set.
2. **Call protected APIs.** Keep the short-lived access token in frontend memory and send `Authorization: Bearer <accessToken>`. Do not put bearer or refresh tokens in logs or URLs.
3. **Refresh an expired access token.** Call `POST /api/v1/auth/refresh-token` with browser credentials enabled. The server verifies the refresh JWT and its stored SHA-256 hash, then rotates it in one transaction. The new access token is returned in JSON and the replacement refresh token is set in the HttpOnly cookie.
4. **Handle refresh replay.** Reuse of a previously rotated refresh token revokes all active tokens in that token family. The browser must sign in again.
5. **Logout.** Call `POST /api/v1/auth/logout` with browser credentials enabled. The server revokes that refresh token and clears the cookie. The already-issued access token remains valid until its short expiry (15 minutes by default).
6. **Change password.** `PATCH /api/v1/auth/change-password` requires the current bearer access token and current password. It updates the bcrypt hash, revokes all refresh sessions for that user, and clears the current refresh cookie. Access tokens already issued remain valid until they expire.

For browser `fetch`, include credentials on requests that set/send cookies:

```js
await fetch('http://localhost:5000/api/v1/auth/login', {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
```

Use the same `credentials: 'include'` option on refresh/logout. Configure `CORS_ORIGINS` with each exact production frontend origin, including scheme and port. Production does not assume a frontend hostname and startup fails if the allowlist is missing. Refresh/logout reject missing or untrusted `Origin` headers. CORS is installed before routes, so allowed `OPTIONS` preflights are handled before authentication middleware. Browser clients should keep the access token in memory and obtain a new one via refresh after a page reload.

For production, configure `TRUST_PROXY_HOPS` to the actual, verified number of proxy hops in front of Express. Do not select a value by guess: the repository does not contain the live ingress/load-balancer topology. Ensure the edge proxy overwrites or sanitizes `X-Forwarded-For`; Express uses only the configured hop count for client IP resolution and rate limiting. Production startup requires this setting.

Concurrent page initialization in one tab shares a refresh promise. Browsers supporting the Web Locks API also serialize refreshes across tabs so a tab that waits sends the rotated cookie rather than replaying the old one. If cross-site third-party cookies are blocked by a browser, `SameSite=None; Secure` cannot override that policy; deploy same-site or through a same-origin backend-for-frontend rather than exposing the refresh token to JavaScript.

Refresh diagnostics log only whether the cookie was received, request origin/hostname, a reason code, whether a matching database row exists, and token/database expiry timestamps. Token values and hashes are never logged.

## Active auth endpoints

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Register, return access token and set refresh cookie |
| POST | `/api/v1/auth/login` | Login, return access token and set refresh cookie |
| POST | `/api/v1/auth/refresh-token` | Rotate refresh cookie and issue a new access token |
| POST | `/api/v1/auth/logout` | Revoke refresh token and clear cookie |
| GET | `/api/v1/auth/profile` | Read authenticated user's profile |
| PATCH | `/api/v1/auth/change-password` | Change password and revoke refresh sessions |

Password recovery remains out of scope: `/auth/forgot-password` and `/auth/reset-password` are not registered. Tables `password_reset_tokens` and `email_outbox` remain removed.

## Configure refresh-token secrets

In `.env`, set distinct random values for:

```env
JWT_ACCESS_SECRET=<random secret, at least 32 characters>
JWT_REFRESH_SECRET=<different random secret, at least 32 characters>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

Generate secret values locally (run twice for two different values):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Never commit `.env` or use example/test secrets in production. Changing either signing secret invalidates the tokens signed with that secret.

## Apply the database migration

Migration 003 recreates only `refresh_tokens` after the earlier migration removed token and recovery tables. **Old refresh sessions were already deleted by migration 002; affected users must sign in again.** The migration preserves `users`.

From PowerShell:

```powershell
Set-Location 'D:\Web_Beta\SVMM\SVMM-backend'
```

1. Confirm `.env` points to the intended database (`DB_HOST`, `DB_PORT`, `DB_NAME`, and `DB_USER`). Do not accidentally migrate production or another database.
2. Back up the database before schema changes. For the local database configured earlier:

   ```powershell
   mysqldump -h localhost -P 3306 -u root svmm > .\svmm-before-refresh-migration.sql
   ```

   For a blank local root password, press Enter if prompted. If `mysqldump` is unavailable, export a backup using MySQL Workbench or your database administrator's process.

3. Apply pending migrations:

   ```powershell
   npm run migrate
   ```

   The runner applies migrations in filename order, records them in `database_migrations`, and skips ones already applied. On your existing database it will apply `003_create_refresh_tokens.js`.

4. Verify the migration:

   ```powershell
   mysql -h localhost -P 3306 -u root svmm -e "SHOW TABLES;"
   ```

   The application tables should include `users`, `refresh_tokens`, and `database_migrations`, and should not include `password_reset_tokens` or `email_outbox`.

5. Restart the backend:

   ```powershell
   npm start
   ```

There is no automatic rollback for migration 003. If needed, restore the backup to a separate database and follow a recovery plan; do not drop `refresh_tokens` while this API is running.
