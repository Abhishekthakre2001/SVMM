# SVMM Backend

Versioned REST API for SVMM, built with Node.js, Express, and MySQL-compatible databases. Controllers handle HTTP concerns; services implement business rules; model modules own parameterized database access.

## Requirements

- Node.js 20 or newer
- MySQL 8+ or MariaDB 10.4+

## Install and configure

```powershell
cd D:\Web_Beta\SVMM\SVMM-backend
npm install
Copy-Item .env.example .env
```

Set `DB_HOST`, `DB_PORT`, `DB_NAME`, and `DB_USER` in `.env`, then set different random `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values (at least 32 characters each). Keep `.env` private and never commit it. Create the database before migrating, for example in MySQL/MariaDB:

```sql
CREATE DATABASE svmm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

For production, use a dedicated database account with only the required schema privileges; do not use the database root account.

## Migrate and run

```powershell
npm run migrate
npm run seed
npm run dev
```

The migration command applies each numbered migration once and records it in `database_migrations`. Migrations 004 and 005 create or rename the website contact submissions table to `enquiries`; if neither table exists, migration 005 creates it. Migration 003 restores the hashed refresh-session table; password recovery remains removed. The prior migration 002 dropped refresh sessions and recovery data, so existing users need to sign in again after migration. See [docs/authentication-flow.md](./docs/authentication-flow.md) for the full migration instructions and authentication flow.

`npm run seed` creates an initial administrator only when `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are all set. It never resets an existing account's password. Remove those seed variables after initial setup.

For production, run `npm start` under a process manager or container orchestrator. The server verifies the database before listening, handles `SIGINT`/`SIGTERM`, and closes the pool gracefully. Terminate TLS at a trusted reverse proxy and configure proxy trust there before deploying behind one.

## API

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh-token` (HttpOnly cookie + trusted Origin)
- `POST /api/v1/auth/logout` (HttpOnly cookie + trusted Origin)
- `GET /api/v1/auth/profile` (authenticated)
- `PATCH /api/v1/auth/change-password` (authenticated)
- `POST /api/v1/contacts` (public contact form submission)
- `GET /api/v1/contacts` (administrator; paginated search and status filter)
- `PATCH /api/v1/contacts/:id` (administrator; update status and remark)
- `GET /api/v1/users` (administrator; pagination, search, filters, sorting)
- `GET /api/v1/users/:id` (administrator)
- `PATCH /api/v1/users/:id` (administrator)
- `DELETE /api/v1/users/:id` (administrator; soft deactivation)
- `GET /health`

Password recovery remains removed. Login/register return a short-lived access token and set a rotating refresh token in an HttpOnly cookie. The browser sends the cookie with `credentials: 'include'`; see the auth flow guide for details. Interactive OpenAPI docs: `http://localhost:5000/api-docs`.

Success responses use `{ "success": true, "message": "...", "data": ..., "meta": ... }`. Errors use `{ "success": false, "message": "...", "errors": [...] }`.

## Authentication and account safety

Registration and login return a short-lived access JWT and set a refresh JWT in a host-only, HttpOnly, SameSite=Strict cookie. Refresh JWTs are rotated on every refresh; only SHA-256 token hashes are persisted in MySQL. Reuse of a revoked refresh token revokes its token family. Logout revokes the current refresh token and clears the cookie. The browser sends the cookie with `credentials: 'include'`, and refresh/logout require an allowed `Origin`. The API allows credentials only from the exact `CORS_ORIGINS` allowlist. Production cookies are Secure. Host the frontend and API on the same site so SameSite=Strict cookies are sent. Clients send access tokens as `Authorization: Bearer <accessToken>` on protected requests. The server verifies signature and expiry, then loads the active user from MySQL. Passwords are bcrypt-hashed with a configurable work factor. User registration always creates a regular user; administrators must be provisioned through the one-time seed or another trusted administrative process.

Changing a password revokes all refresh sessions and clears the current browser's refresh cookie; already-issued access JWTs remain valid until their short expiry. The API applies Helmet, request-size limits, API-wide and login-specific rate limits, validation, and centralized error responses. The built-in rate-limit store is process-local; use a shared store if running multiple replicas.

## Database schema

- `users`: unique email, role and status, password hash, timestamps.
- `refresh_tokens`: hashed rotating refresh credentials, family replay tracking, expiry and revocation timestamps.
- `enquiries`: website contact submissions, inquiry status, and administrator remarks.
- `database_migrations`: applied migration filenames and timestamps.

Password reset tokens and the recovery email outbox are not used or created after migration 003. Migration instructions are in [docs/authentication-flow.md](./docs/authentication-flow.md).

## Tests and checks

```powershell
npm test
npm run test:integration
npm run lint
```

Jest/Supertest unit tests exercise request validation, controller responses, cookie flags, origin checks, authorization, error handling, and response secrecy with injected service doubles. Integration tests exercise migrations, registration, password hashing/change, login, refresh rotation/replay handling, logout, and protected profile access against a separate `svmm_test` database. Never point integration tests at a production database.

## Environment variables

See [.env.example](./.env.example). Required values include `DB_HOST`, `DB_NAME`, `DB_USER`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Optional administrator seed values must be supplied together.
Set `CORS_ORIGINS` to a comma-separated list of exact frontend origins, including the scheme and port (for example, `http://72.61.250.112:3000,http://localhost:3000`). After changing it, restart the backend so the new allowlist takes effect.

## Layout

```text
src/
  config/       environment, database, logger, OpenAPI
  controllers/  HTTP request/response handlers
  services/     business logic and transactions
  models/       parameterized SQL repositories
  routes/       versioned endpoint definitions
  middlewares/  authentication, validation, rate limiting, errors
  validators/   request schemas
  utils/        response, JWT, passwords, pagination, errors
  docs/         OpenAPI specification
database/
  migrations/
tests/
```
