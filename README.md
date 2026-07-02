# Expense Tracker – Client

React + Vite single-page app for the Expense Tracker API. Provides auth
(signup/login), a dashboard with a monthly summary chart, transaction
management with filters, and category management.

## Setup

```bash
npm install
```

Optionally create a `.env` from the template if your API is not served via the
dev proxy:

```bash
cp .env.example .env
```

- `VITE_API_BASE_URL` – leave empty to use the Vite dev proxy (`/api` →
  `http://localhost:3000`). For production, set it to your deployed API URL.

## Develop

```bash
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` to the backend on port 3000.
Make sure the server (in `../server`) is running.

## Build

```bash
npm run build     # outputs static assets to dist/
npm run preview   # preview the production build locally
```

Deploy the contents of `dist/` to any static host (S3 + CloudFront, Netlify,
Vercel, etc.). Set `VITE_API_BASE_URL` at build time to point at your API.
