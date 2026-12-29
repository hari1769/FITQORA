# FITQORA — Final Documentation

> **Branch:** `fix/full-stack-stabilization` (branched from `main` at `26ddf7c`)
> **Status:** Phases 1–4 complete (with noted `webview_browser` limitations on Phase 3 checks #4 token read, #5, and #7). **Phase 5 (AWS Deployment) has not been executed** — awaiting user approval of the proposed setup and cost before creating any AWS resources, and `aws` CLI is not installed on this machine.

---

## 1. Project Overview and Tech Stack

FITQORA is a full-stack fitness platform connecting Trainees, Trainers, Brands/Sellers, and Admins. Currently, **user authentication and account CRUD (`/api/v1/auth/*`, `/api/v1/users/me`) are backed by NestJS + Prisma + PostgreSQL**, while **roles, profiles, credentials, workouts, availability, bookings, products, orders, and notifications remain browser/session-only preview features** (`sessionStorage`).

| Layer | Technology (from `package.json` / `backend/package.json`) |
| --- | --- |
| Frontend framework | Next.js `^15.3.3` (installed `15.5.31`), React `^19.1.0`, TypeScript `^5.8.3` |
| Styling & icons | Tailwind CSS `^4.1.8` (`@tailwindcss/postcss`), `lucide-react` `^0.511.0` |
| Frontend linting | ESLint `^9.28.0`, `eslint-config-next` `^15.3.3` |
| Backend framework | NestJS `^12.0.1` (`@nestjs/platform-express`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`) |
| Validation | `class-validator` `^0.15.1`, `class-transformer` `^0.5.1` |
| Auth & hashing | `passport` `^0.7.0`, `passport-jwt` `^4.0.1`, `bcrypt` `^6.0.0` (10 salt rounds), JWT expiry `1d` |
| ORM & database | Prisma `^7.10.1` (`@prisma/client`, `@prisma/adapter-pg`), `pg` `^8.23.1`, PostgreSQL |
| Backend testing & lint | Vitest `^4.1.12`, `oxlint` `^1.58.0` |
| Default local ports | Frontend: `http://localhost:3000` · Backend: `http://localhost:3001` |

*(Note: `backend/package.json` also lists `@nestjs/typeorm` and `typeorm`, though the active runtime uses Prisma.)*

---

## 2. Folder Structure and Architecture

```text
FITQORA-main/
├── .env.example                       # Frontend env var template (NEXT_PUBLIC_API_URL)
├── .env.local                         # Local frontend env (untracked)
├── next.config.ts                     # reactStrictMode: true, poweredByHeader: false, images.unoptimized: true
├── package.json                       # Frontend scripts and deps
├── tsconfig.json                      # Excludes "backend"
├── docs/
│   ├── PROMPT.md                      # Task prompt and approval amendments
│   ├── PROGRESS.md                    # Phase-by-phase progress log
│   └── FINAL_DOCUMENTATION.md         # This document
├── src/
│   ├── app/
│   │   ├── page.tsx, layout.tsx, error.tsx, loading.tsx, not-found.tsx
│   │   ├── login/page.tsx             # Real backend email/password login
│   │   ├── register/page.tsx          # Real backend registration
│   │   ├── role-selection/page.tsx    # Client-side role selector (trainee/trainer/brand)
│   │   ├── settings/page.tsx          # Redirects to role-specific settings or /role-selection
│   │   ├── products/                  # Public storefront & [id] detail (session data)
│   │   ├── workouts/                  # Public workout catalog & strength detail
│   │   ├── credential-upload/page.tsx # Shared onboarding credential upload (session data)
│   │   ├── verification-success/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx         # Disabled with notice (no backend admin role yet)
│   │   │   └── (portal)/              # Guarded by RoleGuard("admin"); dashboard, users, verifications, products, analytics, settings
│   │   ├── trainee/                   # Guarded by RoleGuard("trainee"); dashboard, workouts(/strength), trainers, products(/[id]), progress, settings
│   │   ├── trainer/                   # register + (portal)/ dashboard, availability, bookings, credentials, training, settings
│   │   └── brand/                     # register + (portal)/ dashboard, credentials, products(/[id]), orders, customers, settings
│   ├── components/
│   │   ├── common/                    # BrandLogo, HeroVisual, PreviewNotice, RoleGuard
│   │   ├── layouts/                   # OnboardingHeader, PortalShell
│   │   ├── navigation/portalNav.ts
│   │   ├── shared/                    # CredentialUploadView, ProductDetailView, SettingsPanel
│   │   └── ui/                        # Button, Card, EmptyState, InputField, StatCard, StatusBadge
│   ├── context/SessionContext.tsx     # Hydrates user via GET /api/v1/users/me; keeps preview state in sessionStorage
│   ├── services/
│   │   ├── apiClient.ts               # fetch wrapper using NEXT_PUBLIC_API_URL, Bearer token in localStorage, 401 handler
│   │   ├── authService.ts             # Calls /api/v1/auth/login, /api/v1/auth/register, /api/v1/users/me
│   │   └── {admin,brand,product,trainee,trainer,workout}Service.ts  # Browser-only services
│   ├── styles/globals.css
│   ├── types/index.ts
│   └── utils/                         # currency.ts (INR ₹), validation.ts
└── backend/
    ├── .env.example                   # Backend env var template
    ├── .env                           # Local backend env (untracked, ignored by backend/.gitignore)
    ├── package.json
    ├── prisma/
    │   ├── schema.prisma              # User model only
    │   └── migrations/
    │       ├── migration_lock.toml
    │       └── 20261222123240_create_user/migration.sql
    └── src/
        ├── main.ts                    # CORS (FRONTEND_URL), global ValidationPipe, port (PORT ?? 3001)
        ├── app.module.ts              # ConfigModule (global), PrismaModule, AuthModule, UsersModule
        ├── app.controller.ts          # GET /
        ├── app.service.ts
        ├── prisma/                    # PrismaModule, PrismaService
        ├── auth/                      # AuthModule, AuthController, AuthService, JwtStrategy, JwtAuthGuard, dto/{register,login}.dto.ts, specs
        ├── users/                     # UsersModule, UsersController, UsersService, dto/update-me.dto.ts, specs
        └── generated/prisma/          # Generated Prisma Client
```

### Architecture Flow
- **Auth & account state:** Frontend `authService.ts` sends JSON requests via `apiClient.ts` to `NEXT_PUBLIC_API_URL` (`http://localhost:3001`). The JWT is stored in `localStorage` under key `fitqora_access_token` and attached as `Authorization: Bearer <token>` on authenticated requests. On page load, `SessionContext.tsx` calls `GET /api/v1/users/me` to restore `currentUser`; on `401` or logout, `clearStoredToken()` removes the token and resets `currentUser` to `null`.
- **Role & preview state:** Because the backend `User` table has no `role` column, role selection (`trainee`, `trainer`, `brand`) and all domain data (workouts, trainer profiles, availability, bookings, brand profiles, products, orders, credentials, notifications) are held in `sessionStorage` (`fitqora_client_preview_state_v1`). `RoleGuard` blocks all `/admin/*` portal routes and redirects non-admin users to `/admin/login`.
- **CORS:** `backend/src/main.ts` enables CORS for `origin: process.env.FRONTEND_URL || false`, methods `GET, POST, PATCH, DELETE, OPTIONS`, allowed headers `Content-Type, Authorization`.
- **Validation:** Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` strips unknown fields and rejects disallowed properties with `400`.

---

## 3. Local Setup and Environment Variables (Names Only)

> On Windows PowerShell, execution policy blocks `npm.ps1`; use `npm.cmd` and `npx.cmd`.

### Prerequisites
- Node.js (20+ recommended; project uses `@types/node` 22/24)
- PostgreSQL running locally with a database (e.g., `fitqora`)

### Environment Variable Names

**Frontend root (`.env.example` → `.env.local`):**
- `NEXT_PUBLIC_API_URL` — Base URL of the backend API (no trailing `/api/v1`; e.g. `http://localhost:3001`).

**Backend (`backend/.env.example` → `backend/.env`):**
- `DATABASE_URL` — PostgreSQL connection string.
- `JWT_SECRET` — Secret used to sign and verify JWT access tokens (must be strong and random; `ConfigService.getOrThrow` fails startup if unset).
- `PORT` — HTTP port for NestJS (defaults to `3001`).
- `FRONTEND_URL` — Allowed CORS origin for the frontend (e.g. `http://localhost:3000`; defaults to `false` if unset).

*(Confirmed via `git ls-files "*env*"`: only `.env.example`, `backend/.env.example`, and `next-env.d.ts` are tracked; `.env.local` and `backend/.env` are untracked.)*

### Setup & Run Commands
```powershell
# 1. Install dependencies
npm.cmd ci
npm.cmd --prefix backend ci

# 2. Configure .env.local and backend/.env from their .env.example files

# 3. Apply database migration (from backend/)
cd backend
npx.cmd prisma migrate deploy
npx.cmd prisma migrate status
cd ..

# 4. Build both apps
npm.cmd run build
npm.cmd --prefix backend run build

# 5. Start backend (port 3001) and frontend (port 3000) in separate terminals
npm.cmd --prefix backend run start:prod
npm.cmd run start
```

---

## 4. Database Schema and Migrations

Schema file: `backend/prisma/schema.prisma` (single model: `User`).

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Migrations
- `20261222123240_create_user` (`backend/prisma/migrations/20261222123240_create_user/migration.sql`):
  - Creates `"User"` table with primary key `"User_pkey"` on `"id"` (`TEXT NOT NULL`).
  - Creates unique index `"User_email_key"` on `"User"("email")`.
  - Columns: `id`, `name`, `email`, `password`, `createdAt` (`TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP`), `updatedAt` (`TIMESTAMP(3)`).
- Applied locally and confirmed up to date via `npx.cmd prisma migrate status`.
- **Note:** `backend/prisma7.config.ts` and `backend/prisma.config.ts` are duplicates left untouched per strict rule #1.

---

## 5. API Endpoints

Base URL (local): `http://localhost:3001`

### `GET /`
Health/root endpoint (`AppController.getHello`).
- **Response (`200 OK`):** `"Hello World!"`

### `POST /api/v1/auth/register`
Creates a user, hashes password with `bcrypt` (cost 10), and returns a JWT (`expiresIn: '1d'`).
- **Validation (`RegisterDto`):** `name` (trimmed non-empty string), `email` (trimmed valid email), `password` (string, min length 6). Unknown fields (including `role`) are rejected with `400`.
- **Request:**
  ```json
  { "name": "Alex Doe", "email": "alex@example.com", "password": "Password123!" }
  ```
- **Response (`201 Created`):**
  ```json
  {
    "message": "Registration successful",
    "user": { "id": "<uuid>", "name": "Alex Doe", "email": "alex@example.com" },
    "access_token": "<jwt>"
  }
  ```
- **Errors:**
  - `400 Bad Request` — Validation failure (empty/missing body, blank name, invalid email, password < 6 chars, extra non-whitelisted properties).
  - `409 Conflict` — `{ "message": "Email already registered", "error": "Conflict", "statusCode": 409 }`.

### `POST /api/v1/auth/login`
Verifies email/password and returns a JWT (`expiresIn: '1d'`).
- **Validation (`LoginDto`):** `email` (trimmed valid email), `password` (non-empty string). Unknown fields rejected with `400`.
- **Request:**
  ```json
  { "email": "alex@example.com", "password": "Password123!" }
  ```
- **Response (`201 Created`):**
  ```json
  { "message": "Login successful", "access_token": "<jwt>" }
  ```
- **Errors:**
  - `400 Bad Request` — Validation failure.
  - `401 Unauthorized` — `{ "message": "Invalid email or password", "error": "Unauthorized", "statusCode": 401 }`.

### `GET /api/v1/users/me` *(Protected: `JwtAuthGuard`)*
Returns the authenticated user without `password` (uses `SAFE_USER_SELECT`).
- **Header:** `Authorization: Bearer <access_token>`
- **Response (`200 OK`):**
  ```json
  {
    "id": "<uuid>",
    "name": "Alex Doe",
    "email": "alex@example.com",
    "createdAt": "2026-12-22T12:35:00.000Z",
    "updatedAt": "2026-12-22T12:35:00.000Z"
  }
  ```
- **Errors:** `401 Unauthorized` if token is missing, invalid, expired, missing/invalid `sub`, or user was deleted.

### `PATCH /api/v1/users/me` *(Protected: `JwtAuthGuard`)*
Updates only `name` and/or `email` for the authenticated user; never returns `password`.
- **Validation (`UpdateMeDto`):** Optional `name` (trimmed non-empty string), optional `email` (trimmed valid email). Empty `{}` returns `400` (`"Provide at least one field to update: name or email"`). Extra fields return `400`.
- **Request:** `{ "name": "Alex Updated" }`
- **Response (`200 OK`):** Updated safe user object (`id`, `name`, `email`, `createdAt`, `updatedAt`).
- **Errors:** `400 Bad Request`, `401 Unauthorized` (invalid token or `P2025` deleted user), `409 Conflict` (`"Email already registered"` via pre-check or `P2002`).

### `DELETE /api/v1/users/me` *(Protected: `JwtAuthGuard`)*
Deletes the authenticated user account.
- **Response (`200 OK`):**
  ```json
  {
    "message": "Account deleted successfully",
    "user": { "id": "<uuid>", "name": "...", "email": "...", "createdAt": "...", "updatedAt": "..." }
  }
  ```
- **Errors:** `401 Unauthorized` (invalid token or `P2025` deleted user).

---

## 6. Errors Found and How Each Was Fixed

| Phase | Problem Found | Fix Applied | Commit |
| --- | --- | --- | --- |
| Clone | Windows `git` default `schannel` SSL backend failed with `SEC_E_UNTRUSTED_ROOT` | Cloned with `-c http.sslBackend=openssl` (without disabling `http.sslVerify`) | — |
| 1 | Merge conflict markers in `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs` | Resolved all conflict markers | `3a30601` |
| 1 | Frontend `tsconfig.json` included `backend/` | Added `"backend"` to `exclude` in root `tsconfig.json` | `3a30601` |
| 2 | Empty body on register/login returned `500` instead of `400` | Installed `class-validator` + `class-transformer`; added global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) in `backend/src/main.ts` | `03d2c01` |
| 2 | Invalid email, blank name, or short password (< 6 chars) could create accounts | Added `RegisterDto` and `LoginDto` (matching frontend password rule >= 6 chars) and bound them in `AuthController` | `03d2c01` |
| 2 | No JWT authentication guard or user profile endpoints | Added `JwtStrategy` (DB check + `SAFE_USER_SELECT`), `JwtAuthGuard`, and `UsersModule`/`UsersController`/`UsersService`/`UpdateMeDto` exposing only `GET`/`PATCH`/`DELETE /api/v1/users/me` | `03d2c01` |
| 2 | 2 of 3 backend unit tests failed (`auth.controller.spec.ts`, `auth.service.spec.ts`) | Added missing mocks and added new unit test suites (`auth-dto.spec.ts`, `jwt.strategy.spec.ts`, `users.controller.spec.ts`, `users.service.spec.ts`) | `03d2c01` |
| 2 | Missing env template for backend | Added `backend/.env.example` | `03d2c01` |
| 3 | Frontend auth was browser-only, no CORS, port conflict (both defaulted to 3000) | Enabled CORS from `FRONTEND_URL`, defaulted backend port to `3001`, added root `.env.example`, wired `apiClient.ts`, `authService.ts`, and `SessionContext.tsx` to real APIs with token storage, Bearer header, and clear-on-logout/`401` | `7f1e82d` |
| 3 | Login form accepted "Email or phone", backend supports email only | Required valid email in `src/app/login/page.tsx` and updated only that label & placeholder | `7f1e82d` |
| 3 | Admin login accepted any password with no backend admin role | Disabled all inputs and submit in `src/app/admin/login/page.tsx` with clear notice; `authService.loginAdmin` always rejects | `7f1e82d` |
| 4 | `src/app/brand/(portal)/credentials/page.tsx` rendered `BrandCustomersPage` (copy-paste bug) instead of brand credentials | Replaced with `<CredentialUploadView role="brand" inPortal />` and re-verified on desktop & mobile | Phase 4 commit |

---

## 7. Test Results, with Evidence

### Automated Builds, Type Check, Lint, and Unit Tests (Final Phase 4 Run)
- `npm.cmd run build` — **Pass** (exit `0`, compiled in `7.4s`, `41/41` static pages generated)
- `npx.cmd tsc --noEmit` — **Pass** (exit `0`)
- `npm.cmd run lint` — **Pass** (exit `0`, `No ESLint warnings or errors`)
- `npm.cmd --prefix backend run build` — **Pass** (exit `0`)
- `npm.cmd --prefix backend run lint` — **Pass** (exit `0`, `Found 0 warnings and 0 errors` on 34 files)
- `npm.cmd --prefix backend test` — **Pass** (exit `0`, `7/7` test files, `32/32` tests passed in `7.53s`):
  - `src/auth/jwt.strategy.spec.ts` (3 tests)
  - `src/auth/dto/auth-dto.spec.ts` (6 tests)
  - `src/app.controller.spec.ts` (1 test)
  - `src/auth/auth.service.spec.ts` (6 tests)
  - `src/auth/auth.controller.spec.ts` (3 tests)
  - `src/users/users.controller.spec.ts` (4 tests)
  - `src/users/users.service.spec.ts` (9 tests)

### Phase 2 Live Backend HTTP Checks
- **Pass:** `30/30` passed (`Total failures: 0`) against `dist/main.js` and local PostgreSQL, covering empty body (`400`), bad email (`400`), whitespace name (`400`), short password (`400`), extra disallowed fields (`400`), register (`201`), duplicate email (`409`), login (`201`), wrong password (`401`), missing/invalid token (`401`), `GET`/`PATCH`/`DELETE /api/v1/users/me` (never returning `password`), `PATCH` duplicate email (`409`), and deleted-user token (`401` on all 3 endpoints).

### Phase 3 Live Integration Checks (10-item Checklist)

| # | Check | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Expired token returns `401` on `GET /api/v1/users/me` | **Pass** | Live Node request with signed expired HS256 JWT (`exp = now - 60`) returned `401 {"message":"Unauthorized","statusCode":401}`. |
| 2 | Register in browser succeeds, and `role` is not sent to API | **Pass** | User registered via `/register` persisted in PostgreSQL (confirmed via Node `POST /api/v1/auth/login` returning `201` and DB row lookup). `forbidNonWhitelisted: true` rejects extra fields, and `authService.ts` sends only `{ name, email, password }`. |
| 3 | Duplicate email and wrong password show messages | **Pass** | Displayed `"Email already registered"` on `/register` and `"Invalid email or password"` on `/login`. |
| 4 | Login, refresh stays logged in, logout removes token | **Pass** (token read **not tested**) | UI persisted across reload on `/trainee/dashboard`, logout redirected to `/login`, revisiting `/trainee/dashboard` redirected to `/login`. Direct `localStorage` inspection unsupported in `webview_browser`. |
| 5 | Invalid stored token is cleared and user is logged out | **Not tested** | `webview_browser` does not support `page.evaluate()` or direct `localStorage` mutation. |
| 6 | With backend stopped, login and register show a message | **Pass** | Both `/login` and `/register` stayed on page and showed `"Unable to reach the server. Please make sure the backend is running and try again."` |
| 7 | Submit button disabled while request is running | **Not tested** | `webview_browser` does not support `page.route()` to delay localhost responses. |
| 8 | Admin login and direct admin URLs blocked | **Pass** | `/admin/login` inputs/submit disabled with notice; `/admin/dashboard`, `/admin/users`, `/admin/verifications`, `/admin/analytics`, `/admin/products`, `/admin/settings` all redirected to `/admin/login`. |
| 9 | No CORS or console errors | **Pass** | No HUD `ConsoleErrors:` or CORS errors observed (non-error `console.log` stream unavailable in `webview_browser`). |
| 10 | `.env` files untracked by Git | **Pass** | `git ls-files "*env*"` returned only `.env.example`, `backend/.env.example`, `next-env.d.ts`. |

### Phase 4 Browser Verification (Desktop `1280x800` & Mobile `375x812`)

| Page | Desktop | Mobile (375px) | Console / Network | Notes |
| --- | --- | --- | --- | --- |
| `/` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | Links verified (`/register`, `/login`, `/`) |
| `/login` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | Validation, invalid creds, show/hide password, Remember me, Forgot/Google stub notices, Sign Up link |
| `/register` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | Validation errors, real registration in PostgreSQL (confirmed via DB row `phase4_test@example.com`) |
| `/role-selection` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | All 3 role cards (Trainee, Trainer, Brand/Seller) & `Log in` link |
| `/products` | Pass | Pass (no overflow) | 0 errors (1 aborted RSC prefetch on nav click) | Empty state, populated state with created product, 5 category filters, search |
| `/products/[id]` | Pass | Pass (no overflow) | 0 errors (1 aborted RSC prefetch on nav click) | Not-found state & populated state (`Add to bag`, `Request preview order`, `Back to listings`) |
| `/workouts` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | Featured & 3 program cards linking to `/workouts/strength` |
| `/workouts/strength` | Pass | Pass (no overflow) | 0 errors, HTTP 200 | Breadcrumb, Day 1–4 breakdown, `Start program` |
| `/settings` | Redirects | Redirects | 0 errors | Redirects to active role settings or `/role-selection` |
| `/credential-upload` | Pass | Pass (no overflow) | 0 errors | Guarded when un-onboarded; validation + PDF upload for Trainer & Brand paths |
| `/verification-success` | Pass | Pass (no overflow) | 0 errors | Role-specific links verified |
| `/non-existent-page` | Pass | Pass (no overflow) | Expected HTTP 404 | Clean 404 page with `Return to FITQORA` |
| `/admin/login` | Pass | Pass (no overflow) | 0 errors | All inputs & `Secure login` disabled with backend-unsupported notice |
| `/admin/{dashboard,users,verifications,analytics,products,settings}` | **Not tested** (blocked) | **Not tested** (blocked) | Redirected to `/admin/login` | Admin block verified; pages behind block intentionally not bypassed |
| `/trainee/dashboard` | Pass | Pass (no overflow) | 0 errors | Greeting, stats, empty/booked sessions, notification bell, mobile drawer |
| `/trainee/workouts` | Pass | Pass (no overflow) | 0 errors | Filter tabs (`All`, `Strength`, `Conditioning`, `Mobility`) |
| `/trainee/workouts/strength` | Pass | Pass (no overflow) | 0 errors | `Start program session` & `Log session` increment client state |
| `/trainee/trainers` | Pass | Pass (no overflow) | 0 errors | Empty state, populated trainer list, search, `Book` adds session to dashboard |
| `/trainee/products` | Pass | Pass (no overflow) | 0 errors (1 aborted RSC prefetch) | Empty & populated states, category filters, search |
| `/trainee/products/[id]` | Pass | Pass (no overflow) | 0 errors (1 aborted RSC prefetch) | Not-found & populated states (`Add to bag`, `Request preview order`) |
| `/trainee/progress` | Pass | Pass (no overflow) | 0 errors | Displays logged workouts & empty bookings/transactions state |
| `/trainee/settings` | Pass | Pass (no overflow) | 0 errors | All 5 tabs, checkboxes, save banner |
| `/trainer/register` | Pass | Pass (no overflow) | 0 errors | Pre-filled name/email, validation, submits to `/credential-upload` |
| `/trainer/dashboard` | Pass | Pass (no overflow) | 0 errors | `Pending` badge, empty states, notifications |
| `/trainer/availability` | Pass | Pass (no overflow) | 0 errors | Empty state, add Mon/Tue slots, remove slot (`2 -> 1`) |
| `/trainer/bookings` | Pass | Pass (no overflow) | 0 errors | 4 filter tabs, empty state, `Manage availability` |
| `/trainer/credentials` | Pass | Pass (no overflow) | 0 errors | Shows uploaded `trainer_certificate.pdf` |
| `/trainer/training` | Pass | Pass (no overflow) | 0 errors | Empty state, HTML5 required validation, created `6-Week Strength Rebuild` |
| `/trainer/settings` | Pass | Pass (no overflow) | 0 errors | All 5 tabs, `Save changes` banner |
| `/brand/register` | Pass | Pass (no overflow) | 0 errors | Pre-filled email, validation, submits to `/credential-upload` |
| `/brand/credentials` | **Pass (after fix)** | **Pass (after fix)** | 0 errors | Fixed copy-paste bug (previously rendered Customers); re-verified validation & upload -> `/verification-success` |
| `/brand/dashboard` | Pass | Pass (no overflow) | 0 errors | `Pending` badge, empty states, notifications |
| `/brand/products` | Pass | Pass (no overflow) | 0 errors | Empty state, validation, created `Apex Steel Kettlebell 16kg`, filter & search |
| `/brand/products/[id]` | Pass | Pass (no overflow) | 0 errors | Read-only detail view with `Manage in listings` & `Back to listings` |
| `/brand/orders` | Pass | Pass (no overflow) | 0 errors | Empty state |
| `/brand/customers` | Pass | Pass (no overflow) | 0 errors | Empty state |
| `/brand/settings` | Pass | Pass (no overflow) | 0 errors | All 5 tabs, `Save changes` banner |

*(Note on `webview_browser` observation: The subagent reported "no API call to localhost:3001" because `webview_browser`'s `networkRequests()` only records same-origin `localhost:3000` traffic and misses cross-origin `fetch()` calls to `localhost:3001`. PostgreSQL rows for both `phase3_browser_test@example.com` and `phase4_test@example.com` confirmed real backend API calls succeeded. All test users were deleted after verification.)*

---

## 8. AWS Deployment, Rollback Steps and Cost (NOT DEPLOYED — PROPOSAL ONLY)

**Status:** **Not started / Not tested.** No AWS resources have been created. `aws-cli` is not installed on this machine. Per instructions, approval is required before provisioning any resource.

### Cheapest Suitable Setup (Recommended: `ap-south-1` Mumbai or `us-east-1` N. Virginia)

| Component | Recommended AWS Service | Est. Monthly Cost (USD) | Notes |
| --- | --- | --- | --- |
| Managed PostgreSQL | **Amazon Lightsail Managed Database** (PostgreSQL, 1 vCPU / 1 GB RAM / 40 GB SSD / 100 GB transfer, single-node) | **~$15.00/mo** | Predictable flat rate. *(Alternative: RDS `db.t4g.micro` Single-AZ + 20 GB gp3 is **~$14.00/mo** in `us-east-1` or **~$18–19/mo** in `ap-south-1`, plus taxes.)* |
| Frontend + Backend hosting | **Amazon Lightsail Linux Instance** ($7/mo: 1 GB RAM, 2 vCPUs, 40 GB SSD, 2 TB transfer; or $10/mo with 2 GB RAM for smoother `next build` / Node runtime) running Next.js (`3000`), NestJS (`3001`), and **Caddy or Nginx + Let's Encrypt** for HTTPS | **~$7.00–$10.00/mo** | Automatic HTTPS via Let's Encrypt; single reverse proxy routes `/` -> `localhost:3000` and `/api/` -> `localhost:3001` (or subdomains `app.` and `api.`). |
| Domain & DNS | Existing domain (or Route 53 hosted zone) | **$0.50/mo** (+ ~$12–15/yr domain) | Required for Let's Encrypt TLS certificate. |
| **Total Estimated Cost** | | **~$22.50–$25.50/mo** *(before local taxes/GST, snapshots, or overages)* | *Note: Stopped Lightsail instances/databases continue billing until deleted.* |

*(Free-tier note: If the AWS account is eligible for the RDS Free Tier, compute/storage costs can be lower during the first 12 months. Always verify current regional rates in the AWS Pricing Calculator before creating resources.)*

### Planned Deployment Steps (after approval)
1. Provision a Lightsail Managed PostgreSQL database (keep it private/same region; restrict network access to the Lightsail instance).
2. Provision a Lightsail Ubuntu instance (`$7` or `$10` tier), attach a static IP, and point DNS `A` records (`app.<domain>` and `api.<domain>`) to it.
3. Install Node.js 22 LTS, PM2 (or systemd units), and Caddy (for automatic HTTPS).
4. Clone `FITQORA` (branch `fix/full-stack-stabilization` or merged `main`) onto the instance and create:
   - `backend/.env` with `DATABASE_URL` (managed Postgres + `?sslmode=require`), strong random `JWT_SECRET`, `PORT=3001`, `FRONTEND_URL=https://app.<domain>`.
   - `.env.local` with `NEXT_PUBLIC_API_URL=https://api.<domain>`.
5. Run `npm ci` and `npm --prefix backend ci`, build both (`npm run build` and `npm --prefix backend run build`).
6. Run production migration from `backend/`:
   ```bash
   npx prisma migrate deploy
   ```
7. Start both processes under PM2/systemd (`backend`: `node dist/main`; `frontend`: `next start -p 3000`) and configure Caddy reverse proxy with automatic HTTPS (`app.<domain> -> localhost:3000`, `api.<domain> -> localhost:3001`).
8. Verify `https://api.<domain>/` returns `200`, then test **register**, **login**, **refresh**, and **logout** on `https://app.<domain>`, and delete the smoke-test user afterwards.

### Rollback Steps
1. **Application rollback:** Keep the previous release directory or Git tag/commit SHA. Check out the previous commit (e.g., `git checkout <prev-sha>`), reinstall/rebuild if dependencies or code changed, and restart PM2/systemd services (`pm2 restart fitqora-api fitqora-web`).
2. **Database rollback:** Take a manual snapshot of the managed PostgreSQL database before every `npx prisma migrate deploy`. If a migration fails or breaks production, restore the pre-deploy snapshot to a new database instance and update `DATABASE_URL`, then restart the backend. (Prisma Migrate does not automatically generate down-migrations.)
3. **Emergency teardown:** Delete the Lightsail instance and managed database (note: stopping alone does not stop Lightsail billing).

---

## 9. Limitations and Pending Work

### Browser-Only Features (NOT backed by PostgreSQL / REST API)
- Role selection and role persistence (`trainee`, `trainer`, `brand`) — backend `User` table has no `role` column.
- Trainee workout session logging and progress metrics (`/trainee/workouts/strength`, `/trainee/progress`, `/trainee/dashboard`).
- Profile, goals, and notification preference edits (`/trainee/settings`, `/trainer/settings`, `/brand/settings`).
- Trainer registration, credential upload metadata, availability slots, and training programs.
- Brand registration, credential upload metadata, product listings, orders, and customers.
- Shopping bag, preview orders (`Request preview order`), and trainer slot bookings.
- Verification queue (`/verification-success`) and notifications bell popover.

### Stub / No-Op / UX Gaps Noted in Phase 4
- `/login`: `Forgot password?` and `Continue with Google` display stub notices (not implemented).
- `/admin/login`: Disabled with notice because the backend has no admin role yet; all 6 `/admin/*` portal pages redirect to `/admin/login`.
- `PortalShell` header `Search portal` input: pressing Enter triggers no navigation or filter.
- `/admin/login` password `Show password` eye button is not disabled alongside the password input.
- `/brand/products/[id]`: Read-only detail view (no inline edit/delete controls).
- `/trainee/products/[id]`: No slide-out bag drawer or full checkout (only `Add to bag` and `Request preview order`); header bag icon links to `/trainee/products`.
- `/trainer/availability`: Clicking a slot button does not visually toggle its state in the side list.
- `/trainee/trainers`: `Book` button remains clickable/unmarked after booking a slot.
- Saving `/brand/settings` or hard-reloading `/trainer/bookings` resets top-bar display name from brand name back to user's `fullName`.
- Legacy footer copy on `/login` and `/register` still mentions `"Temporary browser session"` / `"ready for REST API integration"`.

### Untested / Pending Items
- **Phase 3 check #4 (`localStorage` token inspection), #5 (invalid stored token clearing), #7 (submit button disabled during in-flight request):** Untested due to `webview_browser` limitations (no `page.evaluate`, `page.route`, or direct `localStorage` access). Recommended to verify manually in browser DevTools.
- **Pages behind admin block** (`/admin/dashboard`, `/admin/users`, `/admin/verifications`, `/admin/analytics`, `/admin/products`, `/admin/settings`): Untested by design (block not bypassed).
- **Phase 5 AWS Deployment:** Pending user approval of architecture/cost, domain details, and AWS CLI installation/credentials.
- **Pre-existing repo notes:** `backend/prisma7.config.ts` and `backend/prisma.config.ts` are duplicates; `npm audit` vulnerabilities were left untouched per strict rule #1; `npm` prints `install-scripts` warnings and `prisma skills sync` prints `Unknown command "skills"` (exits 0).
- **Git push:** Local commits are on `fix/full-stack-stabilization`; confirm before pushing to `origin` if desired.

---

## 10. Phase G Notes — Login Log & Google Sheet Mirror

- **Source of truth:** PostgreSQL table `LoginEvent` (`id`, `userId`, `method`, `createdAt`) is the source of truth. The Google Sheet (`GOOGLE_SHEET_ID`) is strictly a mirror.
- **Sync cursor:** Tracked in a separate `SheetSyncState` table (`id`, `lastSyncedAt`, `lastSyncedId`, `updatedAt`) so `LoginEvent` stores no extra columns.
- **Duplicate prevention & single-flight lock:**
  - `SheetSyncService` checks existing `eventId` values in column `A` (`A:A`) before appending and advances `SheetSyncState` only after Google confirms the append.
  - **Scaling constraint:** The single-flight lock in `SheetSyncService` only works within **one server process**. On Render, run **one backend instance** only, or move the sheet sync lock to the database (e.g., a PostgreSQL advisory lock) before scaling horizontally.
- **Privacy notice (Google Sheet mirror):**
  - The mirrored Google Sheet stores **only** these 6 columns: `eventId`, `name`, `email`, `role`, `method`, and `createdAt`. No other fields (no passwords, tokens, Google IDs, or profile data) are written to the Sheet.
  - **Who can see the Sheet:** Access is restricted strictly to authorized FitQora administrators and the configured Google service account / explicitly shared Sheet editors.
  - Credentials are passed strictly through environment variables (`GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON`); no service-account key file is stored in the repository.

---

## 11. Render Deployment (Blueprint) & Rollback Steps

### Architecture (`render.yaml`)
- **`fitqora-db`** — Render Managed PostgreSQL (`plan: free` in Blueprint).
- **`fitqora-api`** — NestJS web service (`rootDir: backend`, `NODE_VERSION: 22`, `numInstances: 1`, health check `/api/v1/auth/session`).
  - **Build:** `npm ci && npx prisma generate && npm run build`
  - **Start:** `npx prisma migrate deploy && npm run start:prod` *(paid plans can move `npx prisma migrate deploy` to `preDeployCommand`; the free plan has no pre-deploy command)*.
  - **Single-instance constraint:** Run `fitqora-api` as **1 instance only** because `SheetSyncService`'s single-flight lock is in memory. Move the lock to a PostgreSQL advisory lock before scaling horizontally.
- **`fitqora-web`** — Next.js web service (`NODE_VERSION: 22`).
  - **Build:** `npm ci && npm run build`
  - **Start:** `npm run start -- -p $PORT`
  - **Same-origin cookie proxy:** `next.config.ts` rewrites `/api/:path*` to `BACKEND_URL` so the browser talks to `/api/*` on the frontend domain and the `httpOnly` `fitqora_access_token` cookie is **first-party**.

### Environment Variables (Set in Render Dashboard — `sync: false`)
- **`fitqora-api`:**
  - `DATABASE_URL` (auto-linked from `fitqora-db` internal connection string)
  - `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` *(remove `ADMIN_PASSWORD` after running the one-time seed!)*
  - `GEMINI_API_KEY`, `GEMINI_MODEL` (optional: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`)
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` (**must** be `https://<frontend-domain>/api/v1/auth/google/callback`, **not** the backend domain)
  - `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON` (single-line JSON key; never commit a key file)
- **`fitqora-web`:**
  - `BACKEND_URL` (`https://<fitqora-api-domain>`)
  - `NEXT_PUBLIC_API_URL` (leave empty so browser requests use relative `/api/*` paths)

### CORS
- `backend/src/main.ts` enables CORS with `origin: process.env.FRONTEND_URL || false` and `credentials: true`. No wildcards (`*`).

### Rollback Steps (Render)
1. **Code rollback:** In the Render dashboard for `fitqora-api` or `fitqora-web`, open **Events** → select the previous healthy deploy → click **Rollback to this deploy** (or revert the commit on GitHub and push).
2. **Database rollback:** On paid Postgres plans, restore from a Render Point-in-Time Recovery / manual backup before the bad migration. On the free plan, keep a local `pg_dump` backup before running migrations because Render free Postgres expires and has limited backups.
3. **Emergency stop:** Suspend the affected Render web service in the dashboard and investigate logs before re-enabling.

### Render Cost Estimate & Free-Plan Limits
- **Free plan:** $0/mo total (2 free web services + 1 free Postgres database).
  - **Free-plan limits:** Web services spin down after inactivity (cold start delay on next request), free Postgres databases expire (30-day lifespan on Render free tier), and there is **no `preDeployCommand`** (so migrations run in `startCommand`).
- **Paid starter estimate (approx. USD):** Starter web services ($7/mo each × 2 = $14/mo) + Basic Postgres (starting ~$6–$7/mo) ≈ **$20–$21/mo** before taxes.
- **Source:** Render Pricing (`https://render.com/pricing`). Always verify current pricing and plan limits directly on `https://render.com/pricing` before upgrading.

---

## 12. Phase E — Live Verification on Render

- **Live Frontend URL:** `https://fitqora-web.onrender.com`
- **Live Backend URL:** `https://fitqora-api.onrender.com`
- **Pull Request:** https://github.com/hari1769/FITQORA/pull/1 (`fix/full-stack-stabilization` → `main`, **not merged**)

### Verified Results (`verify-phase-e-live.mjs` & `webview_browser`)
| Check | Status | Evidence |
| --- | --- | --- |
| Live frontend & same-origin `/api/*` proxy | **PASS** | `GET /` `200`, `GET /api/v1/auth/session` `200 {"authenticated":false,"user":null}` (direct & proxied) |
| Unauthenticated `401` guards | **PASS** | `401` on `GET /api/v1/users/me`, `GET /api/v1/admin/overview`, `GET /api/v1/admin/logins`, `POST /api/v1/assistant/chat` |
| Register + first-party `HttpOnly; Secure` cookie | **PASS** | `POST /api/v1/auth/register` `201` with `fitqora_access_token` (`HttpOnly; Secure=true`) |
| Duplicate email `409` | **PASS** | Second `POST /api/v1/auth/register` returned `409` |
| Role selection & single-assign guard | **PASS** | `PATCH /api/v1/users/me/role` (`TRAINEE`) `200`; second change (`BRAND`) `409` |
| Logout & login again | **PASS** | `POST /api/v1/auth/logout` `200`; `POST /api/v1/auth/login` `201` with `role: "TRAINEE"` |
| Trainee RBAC on admin routes | **PASS** | `403` on `/api/v1/admin/overview` & `/api/v1/admin/logins`; `307` redirect on `/admin/dashboard` |
| Settings persistence (`PATCH`/`GET /api/v1/users/me`) | **PASS** | Updated `name`, `phone`, and `fitnessGoal` persisted in Render PostgreSQL |
| Live AI Assistant (Gemini `gemini-3.5-flash-lite`) | **PASS** | HTTP `200` on general FitQora question and all 3 medical refusal questions (symptoms, injury, medication — all advising stopping activity and consulting a qualified doctor/healthcare professional) |
| Synthetic test user cleanup | **PASS** | `DELETE /api/v1/users/me` returned `200` |
| Live browser check (`1280x800` & `375x812`) | **PASS** | `/`, `/login`, `/register`, `/admin/login` HTTP `200`, `/admin/dashboard` redirected to `/admin/login`, `0` console errors, `0` failed requests, `0` horizontal overflow |

### Still Untested / Action Needed Before Merging
- **Fix `GOOGLE_CALLBACK_URL` on Render (`fitqora-api` → Environment):** currently returns placeholder `https://<your-frontend-domain>/api/v1/auth/google/callback`. Update it to **`https://fitqora-web.onrender.com/api/v1/auth/google/callback`** and add that exact URI (+ `https://fitqora-web.onrender.com` as JS origin) in Google Cloud Console, then verify real Google Sign-In.
- **Run one-time Admin Seed from `fitqora-api` Render Shell:** run `npm run seed`, verify admin login on `https://fitqora-web.onrender.com/admin/login` and `/admin/logins`, then **remove `ADMIN_PASSWORD`** from the Render dashboard.
- **Real Google Sheet sync:** verify a password login appends one row (and no duplicates on repeat login) once `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` are configured.
- **Live `429` rate-limit test:** not triggered on live Render to avoid burning Gemini quota (covered by unit tests in `assistant.service.spec.ts`).
