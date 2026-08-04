# SignaturePro — Gmail Signature Management Frontend

A production-grade React + TypeScript frontend for a Gmail signature management SaaS: signature building, template management, user/company administration, deployment scheduling, analytics, billing, and support — built for a Node/Express + MongoDB backend.

## Stack

- **React 19** + **TypeScript**, built with **Vite**
- **Tailwind CSS v4** (`@theme` design tokens, CSS custom properties for light/dark themes)
- **Redux Toolkit** for state management
- **React Router v7** (data router, route-level code splitting)
- **Radix UI** primitives for accessible overlays/menus/forms
- **Axios** with an automatic JWT refresh interceptor
- **Recharts** for analytics visualisations
- **DOMPurify** for sanitizing any user-controlled signature HTML

## Getting started

```bash
npm install
cp .env.example .env      # fill in your local API URL / OAuth client ID
npm run dev                # http://localhost:5173
```

```bash
npm run build               # type-check + production build to dist/
npm run preview             # preview the production build locally
npm run lint                 # oxlint
```

The dev server proxies `/api` requests to `http://localhost:5000` (see `vite.config.ts`) so it can be pointed at a local instance of the backend.

## Environment variables

See `.env.example` for the full list. Nothing in this template file contains real credentials — every value is a placeholder. Never commit a populated `.env` file; `.gitignore` already excludes `.env*`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL for the backend REST API (`/api/v1` prefix) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID for "Continue with Google" |
| `VITE_DEMO_MODE` | Enables demo/investor-mode fallback data when the backend is unavailable |
| `VITE_ENABLE_ANALYTICS` / `VITE_ENABLE_BILLING` / `VITE_ENABLE_SUPPORT` | Feature flags |

## Project structure

```
src/
  components/ui/     Design-system primitives (Button, Dialog, DataTable, Toast, ...)
  features/           One folder per product area (signatures, templates, users, billing, ...)
  hooks/               useAuth, useTheme
  layouts/             AuthLayout (split-screen), AppLayout (sidebar shell)
  lib/                  api client, formatting/utility helpers
  routes/              Router configuration with lazy-loaded routes
  services/            One API client module per backend resource
  store/               Redux store + slices (auth, ui, signatures, templates, users)
  styles/              Tailwind v4 theme tokens, light/dark CSS variables
  types/                Shared TypeScript types mirroring backend models
```

## Security notes

- Access tokens are held in memory only (never `localStorage`); refresh happens via an httpOnly cookie against `/auth/refresh`.
- Signature and disclaimer content is rendered as React text nodes (auto-escaped) rather than via `dangerouslySetInnerHTML`, so no signature field can inject raw markup into the app. If a future feature needs to render externally-sourced HTML directly (e.g. importing a signature exported elsewhere), sanitize it with `dompurify` (already a dependency) before rendering.
- No secrets, API keys, or credentials are present in this repository. `.env.example` contains placeholders only.

## Accessibility & responsiveness

Built to WCAG 2.2 AA: keyboard-navigable menus and dialogs (via Radix), visible focus states, semantic landmarks, and `prefers-reduced-motion` support. Layouts are responsive from 320px mobile up through large desktop, with a collapsible sidebar and adaptive tables/cards.
