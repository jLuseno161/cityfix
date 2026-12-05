# CityFix

CityFix lets residents report local problems like broken water points and uncollected waste, upvote what affects them, and track each report until it is resolved.

## SDG Alignment
CityFix directly supports **SDG 11 (Sustainable Cities and Communities)** by giving residents a transparent channel to report urban infrastructure hazards and track municipal maintenance accountability. It also advances **SDG 6 (Clean Water and Sanitation)** by surfacing broken water points, leaks, and drainage blockages so communities can prioritize critical water and sanitation repairs.

## Live Demo
- **Web App (Frontend):** https://cityfix-sandy.vercel.app
- **REST API (Backend):** https://cityfix-amze.onrender.com
- *Note: The API runs on Render's free tier and sleeps after inactivity; the first request after a pause may take ~50–60 seconds to wake up.*

## Demo Accounts
- **Resident Demo Login:**
  - Email: `resident@cityfix.test`
  - Password: `Cityfix123!`
- **Admin Demo Login:** Provided to assessors privately (never stored in public documentation).

## Features
- **Search & Filters:** Debounced keyword search (400 ms), category filter, and status filter.
- **Pagination & Sorting:** Paginated report grid with automatic page-1 reset on filter changes and sorting by newest or most upvoted.
- **Report Submission:** Authenticated residents can submit structured issue reports with client- and server-side validation.
- **Upvotes with Priority Sorting:** One-upvote-per-user-per-report enforced at the database level, driving community priority sorting.
- **Status Timeline:** Chronological public history tracking every status transition from `REPORTED` through `IN_PROGRESS` to `RESOLVED` or `REJECTED`.
- **Admin Dashboard:** Protected admin workspace to manage categories and advance reports through legal status transitions with explanatory notes.
- **Role-Based Access Control:** JWT authentication with `RESIDENT` and `ADMIN` roles enforced by backend Guards (`JwtAuthGuard`, `RolesGuard`).

## Tech Stack
- **Backend:** NestJS, TypeScript, Prisma ORM, Passport JWT, `class-validator`, `@nestjs/throttler`
- **Database:** PostgreSQL (Neon)
- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios
- **Testing:** Vitest & Supertest (backend unit and end-to-end integration tests)
- **Hosting:** Render (API) & Vercel (Frontend)

## Architecture
React calls the NestJS REST API over HTTPS using an Axios client that automatically attaches the user's JWT bearer token. Incoming requests pass through global `ValidationPipe` and NestJS Guards (`JwtAuthGuard` and `RolesGuard`) into the **Controller**, which delegates business logic and state-transition checks to the **Service**, which queries **PostgreSQL (Neon)** via **Prisma**.

The system enforces three access tiers:
1. **Anonymous Visitors:** Can browse, search, filter, sort, and view report details and timelines.
2. **Residents (`RESIDENT`):** Can submit new reports and upvote/un-upvote existing reports.
3. **Administrators (`ADMIN`):** Can transition report statuses along legal paths with notes and manage categories.

## Schema Decisions
Reports reference Categories through a foreign key rather than storing the category name inside each report, so renaming a category updates every report and the database rejects reports that point at a category that doesn't exist. Report status is an enum, which makes invalid values impossible in both TypeScript and PostgreSQL. Upvotes are a separate table with a unique constraint on user and report, so the database itself guarantees one upvote per person. Every status change is stored as a StatusUpdate row, giving residents a public timeline and giving admins an audit trail, and status changes are applied inside a transaction so a report and its history can never disagree.

## Local Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com
cd cityfix
```

### 2. Backend API (`api/`)
```bash
cd api
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, and FRONTEND_URL="http://localhost:5173" in api/.env
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### 3. Frontend Client (`client/`)
```bash
cd ../client
cp .env.example .env
# Set VITE_API_URL="http://localhost:3000" in client/.env
npm install
npm run dev
```

## Running Tests
Backend unit and end-to-end integration tests live inside `api/`:
```bash
cd api

# Unit tests for pure status-transition rules
npm run test

# End-to-end integration tests (runs against a separate isolated test database configured in api/.env.test)
npm run db:test:setup
npm run test:e2e
```

## API Overview

| Method | Endpoint | Description | Required Role |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new resident account | Public |
| `POST` | `/auth/login` | Authenticate and receive JWT + user profile | Public |
| `GET` | `/categories` | List all issue categories | Public |
| `GET` | `/categories/:id` | Get a single category by ID | Public |
| `POST` / `PATCH` / `DELETE` | `/categories` (`/:id`) | Create, update, or delete a category | `ADMIN` |
| `GET` | `/reports` | List reports with search, filters, sort & pagination | Public |
| `GET` | `/reports/:id` | Get report details and status timeline | Public |
| `POST` | `/reports` | Submit a new community issue report | `RESIDENT` / `ADMIN` |
| `GET` | `/reports/upvoted/mine` | List report IDs upvoted by current user | `RESIDENT` / `ADMIN` |
| `POST` / `DELETE` | `/reports/:id/upvote` | Add or remove an upvote on a report | `RESIDENT` / `ADMIN` |
| `GET` | `/admin/reports` | List all reports for administrative review | `ADMIN` |
| `PATCH` | `/admin/reports/:id/status` | Transition report status and log timeline note | `ADMIN` |

*A complete Postman v2.1 collection with `baseUrl` and `adminPassword` variables is available at `docs/postman_collection.json`.*

## Screenshots
1. **Home Page Report Grid**  
   ![Home Page](docs/screenshots/01-home-grid.png)
2. **Search & Filters Applied**  
   ![Search and Filters](docs/screenshots/02-search-filters.png)
3. **Report Detail & Status Timeline**  
   ![Report Detail Timeline](docs/screenshots/03-report-detail-timeline.png)
4. **Report an Issue Form**  
   ![Report Form](docs/screenshots/04-report-form.png)
5. **Admin Dashboard & Status Controls**  
   ![Admin Dashboard](docs/screenshots/05-admin-dashboard.png)
6. **Passing Unit & E2E Test Output**  
   ![Tests Passing](docs/screenshots/06-tests-passing.png)

## Limitations & Next Steps
- **No Photo Uploads:** Reports are currently text-only; integrating cloud object storage (such as Cloudinary or S3) would let residents attach photo evidence.
- **No Email/SMS Notifications:** Residents currently check their report page for updates; adding background email/webhook alerts on status transitions would improve feedback loops.
- **No Map View:** Locations are stored as text areas/landmarks; adding coordinates and an interactive Leaflet/Mapbox view would help visualize issue clusters.
- **Free-Tier Cold Starts:** Hosting the API on Render's free tier introduces a ~50-second spin-up delay after 15 minutes of inactivity.
