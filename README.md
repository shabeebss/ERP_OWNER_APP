# Olive Owner App

Mobile-first executive reporting Progressive Web App (PWA) for the Owner/Chairman of **Olive Publications**.

## Quick Start

```bash
npm i
npm run dev
```

Open `http://localhost:5173`. By default `.env` sets `VITE_USE_MOCKS=false` and connects directly to `https://backend.olivepublications.in`. Set `VITE_USE_MOCKS=true` if you want to test offline with sample data.

### Production Build & Preview

```bash
npm run build
npm run preview
```

## Connecting to the Live Backend

Edit `.env`:

```env
VITE_API_BASE_URL=https://backend.olivepublications.in
VITE_USE_MOCKS=false
```

### Handling CORS in Local Development
If the browser blocks requests to `https://backend.olivepublications.in` with CORS errors during local dev, set:

```env
VITE_USE_PROXY=true
```

This routes API calls through Vite's built-in `/api` dev proxy (`vite.config.ts`).

### Verifying Backend Schemas
In development (`npm run dev`), open **More → API Inspector (Dev)** (`/dev/inspector`) to call every endpoint with the active date range and inspect the raw JSON payload. Update field mappings in `src/api/adapters/*` or query parameter names in `src/api/params.ts` as needed.

## Production Deployment Notes
1. **HTTPS Required**: Service workers, `beforeinstallprompt`, and Web Crypto PIN hashing require HTTPS in production.
2. **SPA Fallback**: Configure your web server/CDN (Nginx, Cloudflare Pages, Netlify, Vercel) to rewrite unknown routes to `/index.html` with `200 OK` so deep links like `/sales` and `/finance` load cleanly.
3. **CORS Headers**: `https://backend.olivepublications.in` must return `Access-Control-Allow-Origin: <your-pwa-origin>`, `Access-Control-Allow-Headers: Authorization, Content-Type`, and `Access-Control-Allow-Methods: GET, POST, OPTIONS`.
4. **Service Worker Caching**: The Workbox service worker caches only the app shell and static assets (`CacheFirst` for images/fonts). Authenticated API responses are intentionally excluded from SW caching.
