# Healthcare website and admin starter

A Next.js App Router starter for a public healthcare website and its separate admin workspace. The initial sitemap and reference research are in [docs/sitemap.md](./docs/sitemap.md).

## Getting started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_BASE_URL`,
`NEXT_PUBLIC_ORGANIZATION_NAME`, and `NEXT_PUBLIC_SITE_URL` as needed. The
current brand name is a placeholder until the organization identity and logo
are supplied.

## Architecture

```text
public/
  images/ logos/ icons/ banners/ uploads/
src/
  app/
    (website)/        # Public routes and independent layout
    admin/            # Admin routes and independent layout
    api/              # Route handlers
  components/
    website/          # Website-only UI
    admin/            # Admin-only UI
    shared/           # Cross-section primitives
  config/             # Organization and environment configuration
  constants/          # Default navigation and shared constants
  hooks/
  lib/                # Validation and framework helpers
  services/           # API and business logic
  styles/
  types/
  utils/
```

The public menu is modeled as recursive data so its renderer and admin editor can support arbitrary nesting. The CSS theme maps centralized semantic tokens to Tailwind utilities such as `bg-primary`, `text-secondary`, and `bg-surface`.

## Scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npx tsc --noEmit` — type-check the project
- `npm run build` — create a production build

## Production integration

Admin authentication requests use the same-origin `/api/v1/auth/*` path; the
Next.js rewrite proxies them to `NEXT_PUBLIC_API_BASE_URL`. This keeps the
backend's HttpOnly refresh cookie first-party in the browser even when the
frontend and API use different domains. Deploy the frontend with the Next.js
server (not as a static export), and set `NEXT_PUBLIC_API_BASE_URL` before its
production build. Set backend `CORS_ORIGINS` to the exact browser frontend
origin. After login, the access token is kept in application memory; the
rotating refresh token is never exposed to JavaScript or browser storage. A
page reload restores the session through `/auth/refresh-token`. Sign out
revokes the refresh token through `/auth/logout` before clearing the in-memory
access token. Only accounts with the `admin` role can access the admin
workspace.

The backend must be running and its MySQL migrations applied for sign-in,
session restoration, and logout to work. Content records, file uploads, and
persistent CRUD are not yet connected; do not enter patient health information
into this starter.
