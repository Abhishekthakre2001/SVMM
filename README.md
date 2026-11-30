# Healthcare website and admin starter

A Next.js App Router starter for a public healthcare website and its separate admin workspace. The initial sitemap and reference research are in [docs/sitemap.md](./docs/sitemap.md).

## Getting started

```bash
npm install
npm run dev
```

Set `NEXT_PUBLIC_ORGANIZATION_NAME` and `NEXT_PUBLIC_SITE_URL` in `.env.local` as needed. The current brand name is a placeholder until the organization identity and logo are supplied.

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

Content and user records are not yet connected to a database. Admin authentication, authorization, file uploads, and persistent CRUD must be implemented before using the dashboard with private or real patient information. Do not enter patient health information into this starter.
