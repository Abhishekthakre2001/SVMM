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

Run `npm run migrate` against the production database as a release step before starting the updated backend. Migration 020 adds donation order-intent columns, and migration 021 adds DOB and address fields used by online donation submissions.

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
- `POST /api/v1/donations/orders` (public; create a Razorpay order and pending donation record)
- `GET /api/v1/donations/locations/states` and `GET /api/v1/donations/locations/districts?stateId=<id>` (public; India address selectors)
- `POST /api/v1/donations/verify` (public; verify and record a captured Razorpay payment)
- `POST /api/v1/donations/webhook` (public; verify Razorpay webhook signature and process captured payments)
- `GET /api/v1/donations` (administrator; paginated donor and payment records)
- `GET /api/v1/users` (administrator; pagination, search, filters, sorting)
- `GET /api/v1/users/:id` (administrator)
- `PATCH /api/v1/users/:id` (administrator)
- `DELETE /api/v1/users/:id` (administrator; soft deactivation)
- `GET /health`

Password recovery remains removed. Login/register return a short-lived access token and set a rotating refresh token in an HttpOnly cookie. The browser sends the cookie with `credentials: 'include'`; see the auth flow guide for details. Interactive OpenAPI docs: `http://localhost:5000/api-docs`.

Success responses use `{ "success": true, "message": "...", "data": ..., "meta": ... }`. Errors use `{ "success": false, "message": "...", "errors": [...] }`.

## Authentication and account safety

Registration and login return a short-lived access JWT and set a host-only, HttpOnly refresh JWT cookie. The cookie uses `SameSite=Lax` in development/test and `SameSite=None; Secure` in production to support genuinely cross-site frontend/API deployments; its path is `/api/v1/auth` and its lifetime matches `JWT_REFRESH_EXPIRES_IN`. No `Domain` attribute is set. Refresh JWTs are rotated on every refresh; only SHA-256 token hashes are persisted in MySQL. Reuse of a revoked refresh token revokes its token family. Logout revokes the current refresh token and clears the cookie with matching path, SameSite and Secure attributes. Browser requests use `credentials: 'include'`; refresh/logout require an allowed `Origin`. The API allows credentials only from exact `CORS_ORIGINS` entries and handles CORS preflight before routes. Set `CORS_ORIGINS` to the real production frontend origin(s); production has no built-in frontend-origin default.

Set production `TRUST_PROXY_HOPS` to the verified number of trusted reverse-proxy hops between the client and Express. The repository does not specify the deployed proxy chain, so do not copy a guessed value. Configure the edge proxy to overwrite or sanitize forwarded IP headers and keep the hop count consistent; Express uses that setting for `req.ip` and rate limiting. Production startup fails if this setting or `CORS_ORIGINS` is absent.

Browsers may block third-party cookies even with `SameSite=None; Secure`. If the frontend and API are on different sites and the browser blocks third-party cookies, use same-site deployment or a same-origin backend-for-frontend; do not weaken the cookie or move refresh tokens into JavaScript storage. Clients send access tokens as `Authorization: Bearer <accessToken>` on protected requests. The server verifies signature and expiry, then loads the active user from MySQL. Passwords are bcrypt-hashed with a configurable work factor. User registration always creates a regular user; administrators must be provisioned through the one-time seed or another trusted administrative process.

Changing a password revokes all refresh sessions and clears the current browser's refresh cookie; already-issued access JWTs remain valid until their short expiry. The API applies Helmet, request-size limits, API-wide and login-specific rate limits, validation, and centralized error responses. The built-in rate-limit store is process-local; use a shared store if running multiple replicas.

## Database schema

- `users`: unique email, role and status, password hash, timestamps.
- `refresh_tokens`: hashed rotating refresh credentials, family replay tracking, expiry and revocation timestamps.
- `enquiries`: website contact submissions, inquiry status, and administrator remarks.
- `donations`: donor details, PAN, DOB and India address, donation purpose and amount, and Razorpay order/payment status.
- `razorpay_webhook_events`: uniquely identified webhook events, committed atomically with payment status changes.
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
For online donations, configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the backend together. Configure `RAZORPAY_WEBHOOK_SECRET` separately; it is required in production. Set `DONATION_ORGANIZER_EMAIL` to the organizer's mailbox to receive full donor and payment details; it defaults to `MAIL_FROM` when unset. Keep all secrets out of frontend variables and source control. The donation form only supports INR and PAN values are masked in the admin listing.
Set `CORS_ORIGINS` to a comma-separated list of exact frontend origins, including the scheme and port (for example, `http://72.61.250.112:3000,http://localhost:3000`). After changing it, restart the backend so the new allowlist takes effect.

## Razorpay donation payments and webhook setup

In the Razorpay Dashboard, create a webhook for the exact public URL
`https://<api-host>/api/v1/donations/webhook`, select the `payment.captured` event, and set its webhook secret in the backend's `RAZORPAY_WEBHOOK_SECRET`. Test and live modes have separate credentials and webhook secrets. The endpoint verifies the signature against the unmodified request bytes and does not require user authentication. Keep the endpoint reachable over HTTPS so Razorpay can retry non-2xx responses.

The donation form sends an `Idempotency-Key` header when creating an order. API clients should also reuse the same key for retries of one logical donation and use a new key for a new donation. The backend persists the local donation intent before calling Razorpay. If the external order result is uncertain, it looks up the Razorpay order by its stored receipt before attempting another creation. A `503` during reconciliation can be retried with the same key. If automatic lookup continues to fail, use the `donationId`, order ID, and receipt in the safe reconciliation log to reconcile the order in the Razorpay Dashboard; never create a second order manually without checking that receipt.

Example create-order request:

```http
POST /api/v1/donations/orders
Content-Type: application/json
Idempotency-Key: 8c0c631e-1f54-40d1-8910-95be602568d2

{"name":"Jamie Lee","email":"jamie@example.com","mobile":"9876543210","pan":"ABCDE1234F","purpose":"Patient care","amount":125}
```

The existing frontend verification request remains:

```http
POST /api/v1/donations/verify
Content-Type: application/json

{"donationId":"18","razorpay_order_id":"order_...","razorpay_payment_id":"pay_...","razorpay_signature":"<checkout signature>"}
```

Razorpay sends webhooks with `x-razorpay-signature` and `x-razorpay-event-id`; clients must not call the webhook endpoint themselves as a substitute for checkout verification. A database error rolls back both the event record and payment update so Razorpay can retry. Duplicate successfully processed event IDs receive HTTP 200 without applying the payment a second time.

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
