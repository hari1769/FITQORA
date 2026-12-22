# FITQORA — Team Handoff Report (Kaviya, Jacklin & Hariharan)

## 1. Implementation Classification Summary

| Area | Status | Notes |
| :--- | :--- | :--- |
| Landing, Login, Register, Role Selection UI | **Implemented** | Matches Figma navy-orange UI; client-side preview auth |
| Trainee, Trainer, Brand & Isolated Admin Portals (41 routes) | **Implemented** | Full layouts, empty states, INR formatting, `RoleGuard` |
| Shared UI Components & Services Architecture | **Implemented** | Typed `src/components/*`, `src/services/*`, `src/types/index.ts` |
| Lint, Strict TypeScript & Production Build | **Implemented** | `next lint`, `tsc --noEmit`, `next build` all passing |
| Live REST API Transport (`NEXT_PUBLIC_API_BASE_URL`) | **Partial** | `apiClient.ts` interface exists; currently executes locally (`executeLocal`) |
| Google OAuth & Forgot Password | **Partial** | Buttons render UI notices; disabled pending backend auth |
| Exercise Library & Nutrition Modules | **Pending** | Not yet built (only 3 workout curriculum templates exist) |
| Automated Unit / Component / E2E Tests | **Pending** | No test runner installed yet |
| FastAPI / PostgreSQL / Docker / AWS CI/CD | **Pending** | External to current frontend repository |

---

## 2. Handoff to Kaviya (Frontend API Integration)

### File Ownership Matrix
- **Kishore Owns (UI / UX / Components / Layouts)**:
  - `src/app/**/page.tsx`, `src/app/**/layout.tsx`, `src/styles/globals.css`, `src/components/**`, `public/images/**`, `docs/frontend/**`
- **Kaviya Owns (API Client & Integration Layer)**:
  - `src/services/apiClient.ts`, `src/services/authService.ts`, `src/services/traineeService.ts`, `src/services/trainerService.ts`, `src/services/brandService.ts`, `src/services/adminService.ts`, `src/services/productService.ts`, `src/services/workoutService.ts`
- **Shared Coordination Files** *(coordinate before modifying)*:
  - `src/types/index.ts`
  - `src/context/SessionContext.tsx`

### Integration Steps for Kaviya
1. Add `NEXT_PUBLIC_API_BASE_URL` check in `src/services/apiClient.ts` (`restClient.isConfigured()` becomes `Boolean(process.env.NEXT_PUBLIC_API_BASE_URL)`).
2. Implement a centralized `fetch` wrapper in `src/services/apiClient.ts` that sets `credentials: "include"` (for HTTP-only auth cookies) or attaches `Authorization: Bearer <token>`, parses JSON, and normalizes errors into `ApiResponse<T>` (`{ ok: boolean; data?: T; error?: string }`).
3. Replace `restClient.executeLocal(...)` calls inside `src/services/*.ts` one domain at a time once Jacklin confirms each FastAPI endpoint.
4. Preserve component contracts: UI pages call `useSession()` methods (`login`, `register`, `addProduct`, `logWorkoutSession`, etc.), so updating `src/services/*` + `SessionContext.tsx` will keep UI components unchanged.
5. For `CredentialUploadView` (`src/components/shared/CredentialUploadView.tsx`), extend `submitCredentials` to upload actual `File` objects via `FormData` instead of metadata-only `CredentialFileItem`.

---

## 3. Handoff to Jacklin (Backend & Database — FastAPI + PostgreSQL)

> **Important**: No backend endpoints exist yet. The endpoints below are **proposed contracts** derived directly from the frontend TypeScript types in `src/types/index.ts` and `src/services/*.ts`. Confirm final URLs and schemas before Kaviya wires them.

### Proposed Endpoint & Payload Contract

#### Authentication & Role Assignment
- `POST /api/v1/auth/register`
  - Request: `{ fullName: string, email: string, password: string }`
  - Response: `ApiResponse<SessionUser>`
- `POST /api/v1/auth/login`
  - Request: `{ identifier: string, password: string, rememberMe: boolean }`
  - Response: `ApiResponse<SessionUser>`
- `PATCH /api/v1/auth/role`
  - Request: `{ role: "trainee" | "trainer" | "brand" }` *(MUST reject `"admin"` on public endpoints)*
  - Response: `ApiResponse<SessionUser>`
- `POST /api/v1/admin/auth/login` *(Separate admin auth endpoint)*
  - Request: `{ username: string, password: string, rememberMe: boolean }`
  - Response: `ApiResponse<SessionUser>` (`role: "admin"`)
- `POST /api/v1/auth/logout`

#### Trainee & Workouts
- `GET /api/v1/workouts/programs` → `ApiResponse<WorkoutProgram[]>`
- `POST /api/v1/trainee/workouts/logs` → Request `{ programId, sessionTitle, durationMinutes, caloriesBurned }` → `ApiResponse<LoggedWorkout>`
- `GET /api/v1/trainee/summary` → `ApiResponse<TraineeStatsSummary>`
- `PATCH /api/v1/users/me` → Request `{ firstName, lastName, email, phone, fitnessGoal }` → `ApiResponse<SessionUser>`
- `POST /api/v1/bookings` → Request `{ trainerId, slotId, sessionTitle, day, timeRange }` → `ApiResponse<BookingItem>`

#### Trainer
- `POST /api/v1/trainers/profile` → Request `{ fullName, email, phone, specialization, hourlyRateInr }` → `ApiResponse<TrainerProfile>`
- `POST /api/v1/trainers/credentials` → `multipart/form-data` (PDF/PNG/JPG) → `ApiResponse<TrainerProfile>`
- `GET /api/v1/trainers` → Public verified trainer discovery (`ApiResponse<TrainerProfile[]>`)
- `POST /api/v1/trainers/availability` & `PATCH/DELETE /api/v1/trainers/availability/:id`

#### Brand & Products
- `POST /api/v1/brands/profile` → Request `{ businessName, businessEmail, phone, category }` → `ApiResponse<BrandProfile>`
- `POST /api/v1/brands/credentials` → `multipart/form-data` → `ApiResponse<BrandProfile>`
- `GET /api/v1/products` & `GET /api/v1/products/:id`
- `POST /api/v1/products` → `{ name, subtitle, category, priceInr, stock, sku, description, highlights }` → `ApiResponse<ProductItem>`
- `PATCH/DELETE /api/v1/products/:id`
- `POST /api/v1/orders` → `{ productId, quantity }` → `ApiResponse<OrderItem>`

#### Admin (Requires `role === "admin"` Middleware)
- `GET /api/v1/admin/overview` → `ApiResponse<AdminOverviewMetrics>`
- `GET /api/v1/admin/verifications` → `ApiResponse<VerificationRequest[]>`
- `PATCH /api/v1/admin/verifications/:id` → Request `{ status: "pending" | "in_review" | "verified" | "rejected" }`
- `GET /api/v1/admin/users`, `GET /api/v1/admin/products`, `DELETE /api/v1/admin/products/:id`, `GET /api/v1/admin/analytics`

### Backend Data & Validation Expectations
- **Currency**: Store all prices, fees, and earnings in **INR** (rupees/paise consistently documented with frontend).
- **Validation**: Enforce min 6-char password, valid email format, 10–15 digit phone, positive product price (`> 0`), and non-negative stock (`>= 0`).
- **Error Format**: Return `{ "ok": false, "error": "Human-readable message" }` with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `422`, `500`).

---

## 4. Handoff to Hariharan (Cloud, Docker & CI/CD)
- **Node Runtime**: Developed on Node `v24.18.0` / npm `11.16.0`.
- **Build & Start**:
  - Build: `npm run build`
  - Serve: `npm run start` (listens on port `3000` by default)
  - Quality gates for GitHub Actions: `npm run lint`, `npx tsc --noEmit`, `npm run build`
- **Environment Variable Required When Backend Connects**:
  - `NEXT_PUBLIC_API_BASE_URL` (e.g., `https://api.fitqora.in` — no trailing slash).
- **Known Deployment Note**: `next.config.ts` sets `images: { unoptimized: true }` and `src/styles/globals.css` uses a local font stack, so Docker/CI builds succeed with zero outbound network dependency on Google Fonts or Next.js image optimization sharp binaries.

---

## 5. Remaining Tasks & Known Issues
1. Create Git branches `develop` and `feature/kishore-frontend` on GitHub and open a PR once branch policy is configured.
2. Decide whether to retain the current Figma Navy/Orange (`#FF8A00`) design system or adopt a Neon Purple accent theme.
3. Implement `Exercise Library` and `Nutrition` screens if required in upcoming sprints.
4. Install `vitest` + `@testing-library/react` + `playwright` and implement the automated test suite defined in `FRONTEND_TESTING.md`.
5. Connect `src/services/*` to Jacklin's confirmed FastAPI endpoints.
