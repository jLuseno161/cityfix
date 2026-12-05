# Deployment Documentation

## 1. Architecture
CityFix is deployed across three managed cloud services:
- **Vercel (Frontend):** Serves the static React/Vite single-page application over HTTPS (`https://cityfix-sandy.vercel.app/`) and communicates with the API via `VITE_API_URL`.
- **Render (Backend API):** Runs the compiled NestJS Node.js service (`https://cityfix-amze.onrender.com`) in Ohio (`us-east`), exposing REST endpoints and enforcing JWT authentication, rate limiting, and validation.
- **Neon (PostgreSQL Database):** Hosts the isolated production database (`cityfix_prod`) in AWS `us-east-2` (Ohio)—co-located with Render to minimize query latency.

---

## 2. Environment Variables

### Backend (`api/` on Render)

| Name | Purpose |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string pointing to the `cityfix_prod` Neon database |
| `JWT_SECRET` | Cryptographically random secret used to sign and verify JWT access tokens |
| `FRONTEND_URL` | Exact `https://` Vercel origin allowed by CORS (comma-separated if multiple) |
| `PORT` | Injected automatically by Render; read by `main.ts` (`process.env.PORT ?? 3000`) |

### Frontend (`client/` on Vercel)

| Name | Purpose |
| :--- | :--- |
| `VITE_API_URL` | Base URL of the deployed Render API (`https://cityfix-amze.onrender.com`), embedded at build time |

---

## 3. Database Setup
A dedicated production database (`cityfix_prod`) was created in Neon separate from development (`neondb`) and testing (`cityfix_test`). Initial migrations and seed data were applied from the local CLI:

```powershell
\$env:DATABASE_URL="postgresql://neondb_owner:<password>@<neon-host>/cityfix_prod?sslmode=require"
npx prisma migrate deploy
\$env:ADMIN_PASSWORD="<demo-password>"
npx prisma db seed
```

---

## 4. Backend Deployment (Render)
- **Service Type:** Web Service (`jLuseno161/cityfix`, branch `main`)
- **Root Directory:** `api`
- **Runtime:** Node
- **Build Command:**
  ```bash
  npm install && npx prisma generate && npm run build
  ```
  - `npm install` installs dependencies; `npx prisma generate` generates the Linux-compatible Prisma Client (excluded from Git); `npm run build` compiles TypeScript into `dist/main.js`.
- **Start Command:**
  ```bash
  npx prisma migrate deploy && node dist/main.js
  ```
  - Applies any pending Prisma migrations against `cityfix_prod` before starting the compiled NestJS server on Render's `process.env.PORT`.

---

## 5. Frontend Deployment (Vercel)
- **Framework Preset:** Vite (`jLuseno161/cityfix`, branch `main`)
- **Root Directory:** `client`
- **Build Command / Output Directory:** `npm run build` / `dist`
- **Environment Variable:** `VITE_API_URL` set to the Render API URL (`https://...onrender.com`, no trailing slash) as a **Config** variable.
- **SPA Rewrite (`client/vercel.json`):** Added a catch-all rewrite so refreshing nested client routes (e.g., `/reports/3`) serves `/index.html` instead of a 404:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```

---

## 6. CORS Configuration
In `api/src/main.ts`, `app.enableCors()` reads `process.env.FRONTEND_URL` and splits on commas (`process.env.FRONTEND_URL.split(",")`). Setting `FRONTEND_URL` on Render to the exact `https://cityfix-sandy.vercel.app` origin (with `https` and no trailing slash) ensures browser preflight and authenticated requests succeed while blocking unauthorized origins.

---

## 7. Issues and Resolutions
1. **Prisma `P1001: Can't reach database server` on Initial Render Deploy**
   - **Cause:** `DATABASE_URL` in Render's Environment Variables had a truncated password from copy-pasting, causing `npx prisma migrate deploy` and `PrismaService` to fail connection/authentication on startup.
   - **Fix:** Replaced `DATABASE_URL` with the full, unquoted Neon connection string for `cityfix_prod`, after which `npx prisma migrate deploy && node dist/main.js` executed cleanly and verified multi-query `$transaction([...])` updates in production.
2. **Missing NestJS Config Files & DI Providers in `api/`**
   - **Cause:** Initial `api/` directory lacked `tsconfig.json` and `nest-cli.json`, and shared modules (`PrismaModule`, `ConfigModule`, `ThrottlerModule`) were not globally registered in `AppModule`.
   - **Fix:** Restored NestJS CLI/TypeScript configs and configured `@Global()` on `PrismaModule` plus `ConfigModule.forRoot({ isGlobal: true })` and `ThrottlerModule.forRoot(...)` in `AppModule`.
3. **Vitest Globals & E2E Configuration**
   - **Cause:** The NestJS project used Vitest rather than Jest, resulting in `ReferenceError: describe is not defined` and a missing `vitest.config.e2e.ts`.
   - **Fix:** Imported `describe`, `it`, `expect`, `beforeAll`, and `afterAll` explicitly from `"vitest"`, created `vitest.config.e2e.ts`, and isolated E2E runs against `cityfix_test` via `dotenv-cli` (`.env.test`).
4. **Vercel `VITE_API_URL` Sensitivity & SPA Refresh 404s**
   - **Cause:** Vercel blocked saving `VITE_API_URL` as "Sensitive" because `VITE_` prefixes are bundled into browser assets, and refreshing `/reports/:id` initially returned a static 404.
   - **Fix:** Saved `VITE_API_URL` as a standard **Config** variable, triggered a redeploy so Vite embedded it at build time, and added `client/vercel.json`.
5. **CORS Blocking Requests Between Vercel and Render**
   - **Cause:** `FRONTEND_URL` on Render initially pointed to `http://localhost:5173`.
   - **Fix:** Updated `FRONTEND_URL` on Render to the exact `https://` Vercel URL (no trailing slash) and redeployed.

---

## 8. How to Redeploy
Both Vercel and Render are connected to the `main` branch on GitHub (`jLuseno161/cityfix`):
1. Commit changes on a feature branch and open a Pull Request into `main`.
2. Merge the Pull Request on GitHub—Render automatically rebuilds `api/` (running `npx prisma migrate deploy` on startup) and Vercel automatically rebuilds `client/`.
