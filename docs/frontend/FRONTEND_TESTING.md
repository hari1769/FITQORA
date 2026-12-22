# FITQORA — Frontend Testing & Verification

## 1. Current Verification Status

| Check | Command | Latest Observed Result | Status |
| :--- | :--- | :--- | :--- |
| ESLint | `npm.cmd run lint` | `No ESLint warnings or errors` | Passed |
| TypeScript Strict Check | `npx.cmd tsc --noEmit` | Exit code `0` (`strict: true`) | Passed |
| Production Build | `npm.cmd run build` | Compiled successfully; 41 App Router routes generated | Passed |
| Live HTTP Route Probe (`localhost:3000`) | `Invoke-WebRequest` | HTTP `200` verified on `/`, `/login`, `/register`, `/role-selection`, `/trainee/dashboard`, `/trainee/workouts`, `/trainee/workouts/strength`, `/trainer/register`, `/brand/register`, `/admin/login`, `/images/hero-fitness.jpg`, `/images/fitqora-logo.png` | Passed |
| Unit / Component Test Suite | *(none installed)* | **0 test files** in `src/`; no Vitest/Jest/RTL runner configured | **Pending** |
| End-to-End Browser Tests | *(none installed)* | No Playwright/Cypress suite configured | **Pending** |

---

## 2. Manual QA Checklist (Session Flows)
1. **Auth & Role Selection**: Register at `/register` → confirm redirect to `/role-selection` → verify Admin is absent from role cards.
2. **Trainee Flow**: Select Trainee → confirm empty states on `/trainee/dashboard` → log session on `/trainee/workouts/strength` → confirm KPI cards, Weekly Goal progress bar, and activity chart update.
3. **Trainer Flow**: Select Trainer → `/trainer/register` → `/credential-upload` → `/verification-success` → `/trainer/availability` (add/toggle/delete slot).
4. **Brand Flow**: Select Brand → `/brand/register` → `/credential-upload` → `/verification-success` → `/brand/products` (create INR-priced product, open `/brand/products/[id]`, verify `₹` formatting).
5. **Admin Isolation**: Attempt `/admin/dashboard` as Trainee/Trainer/Brand → verify redirect to `/admin/login`; sign in at `/admin/login` → approve/reject session application at `/admin/verifications`.

---

## 3. Recommended Automated Test Plan (Next Phase)
To add automated coverage without bloating the production bundle:
1. **Unit Tests (Vitest)**:
   - `src/utils/currency.ts` (`formatINR`, `formatINRWhole` with `0`, decimals, large `en-IN` lakh/crore grouping)
   - `src/utils/validation.ts` (`validateEmail`, `validatePassword`, `validatePhone`, `validatePositiveNumber`)
   - `src/services/*.ts` (`productService.filterProducts`, `trainerService.computeTrainerMetrics`, `adminService.computeOverview`)
2. **Component Tests (`@testing-library/react`)**:
   - `InputField` password toggle & error rendering
   - `RoleGuard` redirect behavior for unauthenticated, mismatched role, and isolated `admin`
3. **E2E Tests (Playwright)**:
   - Full onboarding flow, Brand product creation -> Trainee order placement, and Admin verification approval.
