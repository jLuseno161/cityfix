# Contributions

CityFix was built individually by **Joy Kolia**.

## Summary of Work Built
- **Database Design & Seeding:** Designed the PostgreSQL schema in Prisma (`User`, `Category`, `Report`, `Upvote`, `StatusUpdate`) with enums (`Role`, `ReportStatus`), foreign-key constraints, unique upvote constraints (`@@unique([userId, reportId])`), and an idempotent seed script (`prisma/seed.ts`).
- **Authentication & Role Guards:** Implemented JWT registration and login flows (`AuthModule`), password hashing with `bcrypt`, `ValidationPipe` DTO whitelisting, rate limiting (`@nestjs/throttler`), and class/method-level `RolesGuard` authorization.
- **Categories & Reports API:** Built full CRUD endpoints for categories (`ADMIN`-only mutations) and public/authenticated endpoints for reports with server-side search, filtering, vote-count sorting, and pagination.
- **Status Transition Logic:** Built the pure `canTransition` state machine (`transitions.ts`) and wrapped status updates and `StatusUpdate` timeline history creation inside Prisma `$transaction` blocks.
- **Community Upvotes:** Implemented idempotent upvote and remove-upvote endpoints catching Prisma `P2002` unique violations as `409 Conflict` responses, plus `/reports/upvoted/mine` state syncing.
- **React Client & Admin Dashboard:** Built the Vite + React + Tailwind CSS frontend with `AuthContext` persistence, Axios JWT/401 interceptors, `ProtectedRoute` guards, report listing/detail pages, report submission form, upvote controls, and the admin dashboard.
- **Backend Testing:** Wrote Vitest unit tests for `canTransition` (`transitions.spec.ts`) and Supertest end-to-end integration tests (`cityfix.e2e-spec.ts`) covering `401`, `400`, `403`, `409`, and admin status transitions against an isolated Neon test database (`cityfix_test`).
- **Deployment & Documentation:** Deployed the database on Neon, NestJS API on Render, and React frontend on Vercel; created the Postman collection (`docs/postman_collection.json`); captured live screenshots; and authored `README.md`, `DEPLOYMENT.md`, and `CONTRIBUTIONS.md`.

## Reused & Adapted Patterns from Earlier Weeks
- **Auth & Guard Pattern (Week 2):** Reused the JWT authentication structure and adapted `RolesGuard` from `reflector.get` to `reflector.getAllAndOverride` so `@Roles("ADMIN")` protects entire controller classes (`AdminReportsController`), while stripping `role` from `RegisterDto`.
- **Debounced Search & Lifted Filter State (Week 3):** Reused the 400 ms `useEffect` debounce pattern in `SearchBar.jsx` and lifted filter/pagination state with stale-request cleanup (`ignore` flag) in `HomePage.jsx`.
- **Controlled Forms, Context Persistence & Protected Routes (Week 4):** Adapted controlled form state handlers, `localStorage`-backed `AuthContext`, and redirect-aware `ProtectedRoute` components.
