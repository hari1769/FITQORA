# FitQora Progress Tracker

## Branch
`fix/full-stack-stabilization` (branched from `main` at `26ddf7c`)

## Completed
- Cloned `https://github.com/hari1769/FITQORA.git` with `git -c http.sslBackend=openssl clone https://github.com/hari1769/FITQORA.git .` (without setting `http.sslVerify=false`)
- Confirmed `docs/PROGRESS.md` did not exist on `main`
- Created `docs/PROMPT.md` with full prompt and approval amendments
- Phase 1: Build Errors (committed at `3a30601`)
  - Resolved merge conflict markers in `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`
  - Excluded `"backend"` in frontend `tsconfig.json`
  - Installed frontend and backend dependencies (`npm.cmd ci`)
  - Verified `npm.cmd run build` (exit 0, 41/41 static pages), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd --prefix backend run build` (exit 0)
- Phase 2: Backend Errors
  - Confirmed `backend/.env` is untracked and ignored by `backend/.gitignore:3:.env` (created with local `DATABASE_URL` and randomly generated `JWT_SECRET`; contents never printed or committed)
  - Created database `fitqora` and applied migration `20261222123240_create_user` (`prisma migrate deploy` & `prisma migrate status`: up to date)
  - Confirmed baseline runtime before editing code: `bcrypt` hash/compare worked, `PrismaClient` loaded, live HTTP `register` (201), duplicate email (409), `login` (201), wrong password (401), empty body baseline returned 500 on both register and login
  - Confirmed baseline unit tests: 1 passed (`app.controller.spec.ts`), 2 failed (`auth.controller.spec.ts`, `auth.service.spec.ts`)
  - Installed `class-validator` and `class-transformer` in `backend/` (did NOT run `npm audit fix`)
  - Added global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) in `backend/src/main.ts`
  - Added `RegisterDto` (non-empty trimmed `name`, valid trimmed `email`, `password` >= 6 chars matching `src/utils/validation.ts`) and `LoginDto` (valid trimmed `email`, non-empty `password`)
  - Updated `AuthController` to bind DTOs directly
  - Added `JwtStrategy` (queries DB and returns `401` if user was deleted or `sub` is missing/invalid; excludes `password` via `SAFE_USER_SELECT`) and `JwtAuthGuard`
  - Updated `AuthModule` to register `PassportModule` and export `JwtAuthGuard`, `JwtStrategy`, `PassportModule`
  - Added `UsersModule`, `UsersController`, `UsersService`, and `UpdateMeDto` exposing only `GET`, `PATCH`, `DELETE /api/v1/users/me` protected by `JwtAuthGuard`:
    - Never returns `password`
    - `PATCH /users/me` allows only `name` and `email`; empty `{}` returns `400`; duplicate email returns `409` (both pre-check and `P2002`); deleted user (`P2025`) returns `401`
    - `DELETE /users/me` deletes user and returns `401` on `P2025`
  - Added `backend/.env.example` (variable names/placeholders only)
  - Fixed failing unit tests (`auth.controller.spec.ts`, `auth.service.spec.ts`) and added unit tests (`auth-dto.spec.ts`, `jwt.strategy.spec.ts`, `users.controller.spec.ts`, `users.service.spec.ts`)
  - Verified `npm.cmd --prefix backend run build` (exit 0), `npm.cmd --prefix backend test` (7/7 files, 32/32 tests passed), `npm.cmd --prefix backend run lint` (0 warnings, 0 errors)
  - Verified 30/30 live HTTP checks against `dist/main.js` and local PostgreSQL (`Total failures: 0`), including empty body without header, empty `{}`, bad email, whitespace name, short password (5 chars), extra disallowed fields, duplicate email (409), wrong password (401), missing/invalid token (401), `GET`/`PATCH`/`DELETE /users/me` (never returning `password`), `PATCH` duplicate email (409), and deleted user token returning `401` on all 3 `/users/me` endpoints

- Phase 3: Connect Frontend
  - Enabled CORS for `FRONTEND_URL` (default `http://localhost:3000`) and set default backend port to `3001` in `backend/src/main.ts` and `backend/.env.example`
  - Added root `.env.example` with `NEXT_PUBLIC_API_URL="http://localhost:3001"`
  - Wired `src/services/apiClient.ts`, `src/services/authService.ts`, and `src/context/SessionContext.tsx` to real backend APIs (`/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/users/me`) with token storage, `Authorization: Bearer` header, and clearing on logout or `401`
  - Updated `src/app/login/page.tsx` to require valid email (changed label & placeholder only) and display API errors
  - Disabled `src/app/admin/login/page.tsx` with a clear message (backend has no admin role yet)
  - Verified `npm.cmd run build` (exit 0, 41/41 static pages), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd --prefix backend run build` (exit 0), `npm.cmd --prefix backend test` (7/7 files, 32/32 tests)
  - Phase 3 live verification (backend `3001`, frontend `3000`):
    - Check 1 (expired token 401 on `GET /api/v1/users/me`): PASS (returned `401 Unauthorized` via live Node check)
    - Check 2 (browser register succeeds without sending `role`): PASS (user created in PostgreSQL via browser `/register`, redirected to `/role-selection`; `forbidNonWhitelisted: true` rejects extra fields)
    - Check 3 (duplicate email & wrong password messages): PASS (`"Email already registered"` and `"Invalid email or password"`)
    - Check 4 (login, refresh, logout): PASS for UI flows & session persistence across reload, redirect to `/login` on logout; `localStorage` direct inspection unsupported in `webview_browser`
    - Check 5 (invalid stored token cleared & logged out): NOT TESTED (`webview_browser` does not support `page.evaluate` or direct `localStorage` mutation)
    - Check 6 (offline backend error messages): PASS (`"Unable to reach the server. Please make sure the backend is running and try again."` on both `/login` and `/register`)
    - Check 7 (submit disabled while request running): NOT TESTED reliably (`webview_browser` does not support `page.route()` to delay localhost responses; immediate `isDisabled()` poll returned `false`)
    - Check 8 (admin login & direct admin URLs blocked): PASS (`/admin/login` inputs/button disabled with notice; `/admin/dashboard`, `/admin/users`, `/admin/verifications` all redirected to `/admin/login`)
    - Check 9 (no CORS or console errors): PASS (no HUD `ConsoleErrors:` or CORS errors observed)
    - Check 10 (`.env` files untracked by Git): PASS (`git ls-files "*env*"` shows only `.env.example`, `backend/.env.example`, `next-env.d.ts`)
  - Deleted test users (`phase3_browser_test@example.com` and expired-token test user) and stopped both servers
- Phase 4: Verify
  - Ran full browser verification (desktop `1280x800` and mobile `375x812`) across all public, auth, trainee, trainer, and brand pages plus `/non-existent-page` 404 and admin redirect checks (all 6 `/admin/*` portal routes redirected to `/admin/login`; block not bypassed)
  - Found and fixed copy-paste bug in `src/app/brand/(portal)/credentials/page.tsx` (previously rendered `BrandCustomersPage`; replaced with `<CredentialUploadView role="brand" inPortal />`)
  - Re-verified `/brand/credentials` on desktop (`1280x800`) and mobile (`375x812`): 0 overflow, 0 console/network errors, empty validation error, and PDF submission -> `/verification-success`
  - Confirmed zero horizontal overflow and zero unexpected console errors across all tested pages; documented stub controls, UX gaps, and browser-only features
  - Verified all checks pass after fix:
    - `npm.cmd run build` (exit 0, 41/41 static pages)
    - `npx.cmd tsc --noEmit` (exit 0)
    - `npm.cmd run lint` (exit 0, no ESLint warnings or errors)
    - `npm.cmd --prefix backend run build` (exit 0)
    - `npm.cmd --prefix backend run lint` (exit 0, 0 warnings, 0 errors on 34 files)
    - `npm.cmd --prefix backend test` (exit 0, 7/7 files, 32/32 tests)
  - Confirmed PostgreSQL contained `phase4_test@example.com` (confirming real backend API registration despite `webview_browser` hiding cross-origin `localhost:3001` fetches); deleted `phase4_test@example.com` and stopped both servers
- Final Documentation (initial Phases 1–4)
  - Created `docs/FINAL_DOCUMENTATION.md` covering sections 1–9 (marking Phase 5 AWS deployment and untested Phase 3 items clearly)
- Phase A: Roles and Login Fix (on `fix/full-stack-stabilization`)
  - Pre-check: ran `npx.cmd prisma migrate status` in `backend/` -> `Database schema is up to date!` (`20261222123240_create_user`)
  - Updated `backend/prisma/schema.prisma`: added `UserRole` enum (`TRAINEE`, `TRAINER`, `BRAND`, `ADMIN`), nullable `User.role`, `TrainerProfile`, and `BrandProfile`; created and applied migration `20261227133756_add_roles_and_profiles` and regenerated Prisma Client (`2 migrations found`, `Database schema is up to date!`)
  - Switched JWT transport strictly to `httpOnly` cookie (`fitqora_access_token`) via `backend/src/auth/auth-cookie.ts`, `AuthController` (`register`, `login`, `logout`, `getSession`), `JwtStrategy` (cookie + bearer extractor, `SAFE_USER_SELECT` with `role`), and CORS `credentials: true` in `backend/src/main.ts`
  - Removed all `localStorage` and JSON `access_token` handling from `src/services/apiClient.ts`, `src/services/authService.ts`, `src/context/SessionContext.tsx`, and `src/components/layouts/PortalShell.tsx` (`credentials: "include"` + `POST /api/v1/auth/logout` + `GET /api/v1/auth/session` hydration)
  - Added `PATCH /api/v1/users/me/role` (`UpdateRoleDto`, `UsersService.updateRole`): sets role once (`TRAINEE` / `TRAINER` / `BRAND`), returns `409 Conflict` on a second change unless user is `ADMIN`, and rejects non-admin `ADMIN` self-assignment with `403 Forbidden`
  - Added `ProfilesModule` (`GET/POST /api/v1/trainers/profile(/me)` and `GET/POST /api/v1/brands/profile(/me)`) saving existing trainer and brand registration forms to PostgreSQL with role checks (`403` on wrong role)
  - Updated `src/app/login/page.tsx` to redirect to `/${role}/dashboard` when `role` exists or `/role-selection` when `null`, updated `src/app/role-selection/page.tsx` to redirect users who already have a `role`, updated `src/app/trainer/register/page.tsx` & `src/app/brand/register/page.tsx` to save/hydrate DB profiles, and updated `src/components/shared/CredentialUploadView.tsx` header link
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (41/41 pages), `npm.cmd --prefix backend run build` (exit 0), `npm.cmd --prefix backend run lint` (0 warnings/errors on 46 files), `npm.cmd --prefix backend test` (9/9 files, 50/50 tests passed)
  - Verified 11/11 live HTTP API checks against `backend/dist/main.js` and PostgreSQL (`HttpOnly` cookie set/cleared, no `access_token` in JSON, duplicate email `409`, wrong password `401`, `GET /api/v1/users/me` with `role`, `PATCH /api/v1/users/me/role` `400`/`403`/`200`/`409`, trainer/brand DB profiles `403`/`201`/`200`, `GET /api/v1/auth/session`)
  - Verified end-to-end across two separate `webview_browser` sessions (`1280x800`) with 0 console errors: Trainee/Trainer/Brand register -> role selection -> DB profile forms -> reload persistence -> `/role-selection` auto-redirect -> logout -> invalid login (`401`) -> duplicate email (`409`) -> fresh-browser re-login straight to role dashboard and DB-loaded forms; deleted all test accounts afterwards
- Phase B: Admin Account
  - Added idempotent admin seed script `backend/src/prisma/seed.ts` (`seedAdmin` + `runSeed`) reading `ADMIN_EMAIL` and `ADMIN_PASSWORD`, hashing with `bcrypt` (10 rounds), creating `ADMIN` once, leaving existing `ADMIN` accounts untouched (never overwriting), and failing safely if `ADMIN_EMAIL` belongs to a non-admin user; added `"seed": "node dist/prisma/seed.js"` to `backend/package.json` and `ADMIN_EMAIL`/`ADMIN_PASSWORD` variable names to `backend/.env.example` (never auto-run on deploy)
  - Added `@Roles` (`backend/src/auth/roles.decorator.ts`) and `RolesGuard` (`backend/src/auth/roles.guard.ts`), exported `RolesGuard` from `AuthModule`
  - Added `AdminModule` (`backend/src/admin/admin.module.ts`, `admin.controller.ts`, `admin.service.ts`) protected by `JwtAuthGuard + RolesGuard + @Roles(UserRole.ADMIN)` (`401` unauthenticated, `403` non-admin), exposing `GET /api/v1/admin/overview` and `GET /api/v1/admin/users` (using `SAFE_USER_SELECT`, never returning passwords)
  - Added Next.js server-side middleware `src/middleware.ts` matching `/admin` and `/admin/:path*` (excluding `/admin/login`), validating `fitqora_access_token` against backend `GET /api/v1/auth/session` and redirecting unauthenticated or non-`ADMIN` requests to `/admin/login` before the page shell loads
  - Re-enabled `src/app/admin/login/page.tsx` and updated `authService.loginAdmin` (`src/services/authService.ts`) & `SessionContext.tsx` to use `POST /api/v1/auth/login` + `GET /api/v1/users/me`, verifying role `admin` (immediately calling `POST /api/v1/auth/logout` to clear cookie on non-admin login attempts)
  - Wired `src/services/adminService.ts`, `src/app/admin/(portal)/dashboard/page.tsx`, and `src/app/admin/(portal)/users/page.tsx` to `/api/v1/admin/overview` and `/api/v1/admin/users`
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (41/41 pages + `ƒ Middleware 34.3 kB`), `npm.cmd --prefix backend run build` (exit 0), `npm.cmd --prefix backend run lint` (0 warnings/errors on 56 files), `npm.cmd --prefix backend test` (13/13 files, 68/68 tests passed)
  - Ran `npm.cmd --prefix backend run seed` twice against local PostgreSQL (`Admin account created.` then `Admin account already exists; leaving unchanged.`)
  - Verified `14/14` live HTTP + Next.js middleware checks (`verify-phase-b.mjs`): seed idempotency & non-admin conflict rejection, `401` unauthenticated & `403` trainee on `/api/v1/admin/*`, `409` duplicate email, `401` wrong password, `HttpOnly` cookie, `PATCH /api/v1/users/me/role`, `307` middleware redirects before shell load for unauthenticated/trainee on `/admin*`, `200` seeded admin login + `/api/v1/admin/*` + `/admin/dashboard` + `/admin/users`
  - Verified `webview_browser` end-to-end across desktop (`1280x800`) and mobile (`375x812`) with 0 console errors and 0 horizontal overflow: unauthenticated `/admin/dashboard` redirect, `/admin/login` validation & `401`, trainee register/role-selection -> trainee `/admin/*` middleware redirect & `"Administrator access required."` rejection on `/admin/login`, synthetic admin login -> `/admin/dashboard` -> `/admin/users` -> mobile drawer -> logout; cleaned up synthetic browser test accounts afterwards
- Phase C: AI Helper (COMPLETE — live Gemini verified end-to-end)
  - Added `AssistantChatLog` (`id`, `userId`, `question`, `answer`, `createdAt`, indexed on `[userId, createdAt]`) to `backend/prisma/schema.prisma`, applied migration `20261228113922_add_assistant_chat_log`, and regenerated Prisma Client (`3 migrations found`, `Database schema is up to date!`)
  - Added `backend/src/assistant/` (`AssistantModule`, `AssistantController`, `AssistantService`, `assistant.constants.ts`, `dto/assistant-chat.dto.ts`) protected by `JwtAuthGuard`:
    - Connected to Google AI Studio Gemini API (`https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` with `x-goog-api-key` header) using `GEMINI_API_KEY` and optional `GEMINI_MODEL` (default updated to `gemini-3.5-flash-lite` after `gemini-flash-latest` returned transient HTTP `503` high-demand errors), with fallback support for `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` (`claude-haiku-5-5`); returns `503` with a clear message if neither key is configured; added `GEMINI_API_KEY` and `GEMINI_MODEL` to `backend/.env.example`
    - Enforces per-user rate limits (`10/minute`, `50/day`, returning `429`), keeps `14-day` retention (`>= 7 days` so per-day `AssistantChatLog` counts remain accurate) and `100`-row per-user cap (`>= daily limit 50`), and skips logging on failed requests (`503`, `429`, upstream provider/network errors) so failed attempts do not count toward limits
    - Scopes system prompt (`systemInstruction` / `system`) to FitQora/fitness topics with medical safety guidance (general safety advice + advise consulting a doctor) and redacts secret env values, `AIza*`, or `sk-ant-*` tokens if present in model output; verified prompt and URL never include API keys or other secrets
  - Added `src/services/assistantService.ts` and `src/components/assistant/FloatingAssistant.tsx` mounted in `src/app/layout.tsx` matching the `#080B16`/`#101522`/`#29232A`/`#FF8A00` theme: typed input, 4 tappable suggested questions, voice input (`SpeechRecognition`/`webkitSpeechRecognition` + clear inline fallback/unsupported messages), read-aloud (`speechSynthesis` with `Read aloud`/`Stop reading` toggle + inline unavailable notice), keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape` returning focus to launcher), ARIA labels, and `role="log" aria-live="polite"`
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (41/41 pages), `npm.cmd --prefix backend run build` (exit 0), `npm.cmd --prefix backend run lint` (0 warnings/errors on 64 files), `npm.cmd --prefix backend test` (15/15 files, 81/81 tests passed including 13 assistant unit tests using synthetic mocks only)
  - Verified `4/4` live `503` checks (`verify-phase-c-503.mjs` with both `GEMINI_API_KEY` and `ANTHROPIC_API_KEY` unset): `401` unauthenticated, `400` blank question, `503` missing-key response, and `0` rows written to `AssistantChatLog`
  - Verified `5/5` live Gemini API checks (`verify-phase-c-live.mjs` with `gemini-3.5-flash-lite`, HTTP `200`, 0 secrets leaked, `5` rows persisted in `AssistantChatLog`): FitQora general question, 3 medical refusal samples (symptoms, injury, medication — all advising stopping exercise and consulting a qualified doctor/healthcare professional), and off-topic Python refusal
  - Verified `webview_browser` on `http://localhost:3000` (`1280x800` & `375x812`) with 0 console errors and 0 horizontal overflow: pre-key `503` UI check + keyboard `Enter`/`Tab`/`Shift+Tab`/`Escape` + voice-on `"Listening..."` / fallback + read-aloud notice, and live `200` Gemini answers for both typed input (`1280x800`) and suggested question (`375x812`); cleaned up synthetic test users afterwards

- Phase F: Google Sign-In (implementation, migration, unit tests, and automated checks complete — awaiting user's real Google consent test)
  - Installed `passport-google-oauth20` and `@types/passport-google-oauth20` in `backend/`
  - Updated `backend/prisma/schema.prisma` (`User.password` nullable, `User.googleId` nullable `@unique`), created migration `20261229033500_add_google_id_and_nullable_password/migration.sql` via `prisma migrate diff`, applied with `prisma migrate deploy`, and regenerated Prisma Client (`4 migrations found`, `Database schema is up to date!`)
  - Added `backend/src/auth/google.strategy.ts` (`GoogleStrategy`, `isGoogleOAuthConfigured`, `extractGoogleProfilePayload`) and `backend/src/auth/google-auth.guard.ts` (`GoogleAuthGuard`, `GoogleCallbackAuthGuard`); registered in `AuthModule`; backend boots cleanly even when `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, or `GOOGLE_CALLBACK_URL` are unset (returning `503 Service Unavailable`)
  - Updated `backend/src/auth/auth.service.ts`:
    - Guarded password `login()` with `!user || !user.password` so Google-only accounts (`password: null`) return `401` cleanly
    - Added `loginWithGoogle(...)`: matches by `googleId` first, links existing non-admin accounts by normalized lowercase `email` only when `emailVerified === true` (preserving `password`, `role`, profiles, and chat logs), rejects a second `googleId` on an already linked row (`google_account_conflict`), blocks Google linking for `ADMIN` accounts without updating `googleId` (`admin_password_required`), creates new Google users with `password: null` and `role: null`, and handles `P2002` races cleanly
  - Updated `backend/src/auth/auth.controller.ts` with `GET /api/v1/auth/google` and `GET /api/v1/auth/google/callback`, setting the exact same `httpOnly` cookie (`fitqora_access_token`) via `getAuthCookieOptions`, redirecting to `/role-selection` (when `role` is `null`) or `/${role}/dashboard` (when `role` is set), and redirecting to `/login?error=<code>` without setting a cookie on failure (`admin_password_required`, `google_email_unverified`, `google_account_conflict`, `google_auth_failed`)
  - Added `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` variable placeholders to `backend/.env.example` (never printed or committed real secrets)
  - Wired `"Continue with Google"` on both `src/app/login/page.tsx` and `src/app/register/page.tsx` to `${NEXT_PUBLIC_API_URL}/api/v1/auth/google`, plus inline OAuth error notices for `?error=...` on `/login`
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (41/41 pages, `ƒ Middleware 34.3 kB`), `backend` build (exit 0), lint (`0` warnings/errors on 67 files), tests (`16/16` files, `97/97` tests including new Google strategy, service, and controller tests)
  - Verified `verify-phase-f.mjs` (`5/5` passed, `GOOGLE_CLIENT_SECRET` never printed): `GOOGLE_*` unset returned `503` on both `/api/v1/auth/google` and `/api/v1/auth/google/callback`; synthetic `GOOGLE_*` set returned `302` to `https://accounts.google.com/o/oauth2/v2/auth` with expected `client_id`, `redirect_uri`, `response_type=code`, `scope=email profile`; callback `?error=access_denied` and `?code=invalid-test-code` both redirected `302` to `http://localhost:3000/login?error=google_auth_failed` with no `Set-Cookie`

- Phase G: Login Log & Google Sheet Sync (implementation, separate migrations, unit tests, live Sheets-unset HTTP checks, and docs complete; real Google login row & real Sheet sync marked manual)
  - Installed `googleapis` in `backend/`
  - Added `LoginMethod` enum (`PASSWORD`, `GOOGLE`), `LoginEvent` (`id`, `userId`, `method`, `createdAt` — nothing else), and separate `SheetSyncState` (`id`, `lastSyncedAt`, `lastSyncedId`, `updatedAt`) in `backend/prisma/schema.prisma`
  - Created and applied **two separate migrations**:
    - `20261229041500_add_login_event`
    - `20261229041501_add_sheet_sync_state`
    (confirmed `7 migrations found`, `Database schema is up to date!`)
  - Added `backend/src/sheets/sheet-sync.module.ts` and `backend/src/sheets/sheet-sync.service.ts`:
    - Reads `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` (in-memory env JSON, no key file, never logged)
    - Mirrors only 6 columns (`eventId`, `name`, `email`, `role`, `method`, `createdAt`)
    - Prevents duplicate rows on retry by reading existing `eventId` values from column `A` (`A:A`) before appending, and advances `SheetSyncState` only after confirmed append
    - Retries with bounded exponential backoff (`3` retries: `2s`, `4s`, `8s`) and uses an in-process single-flight lock (documented in `docs/FINAL_DOCUMENTATION.md`: run one Render instance or move lock to PostgreSQL advisory lock)
  - Wired `AuthService` to write one `LoginEvent` row on every successful `PASSWORD` or `GOOGLE` login and trigger non-blocking `scheduleSync()`
  - Added paginated `GET /api/v1/admin/logins` (`GetLoginsQueryDto`, `AdminController`, `AdminService`) protected by `JwtAuthGuard + RolesGuard + @Roles(UserRole.ADMIN)` (`401` unauthenticated, `403` non-admin)
  - Added `src/app/admin/(portal)/logins/page.tsx` (table of name, email, role, sign-in method, time + pagination + privacy notice identifying who can see the mirrored Sheet), `adminService.getLogins(...)`, and `Login Log` link in `src/components/navigation/portalNav.ts`
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (42/42 static pages, `ƒ Middleware 34.3 kB`), `backend` build (exit 0), lint (`0` warnings/errors on 73 files), tests (`17/17` files, `105/105` tests including mocked Google login row & mocked Sheets sync/dedup/retry tests)
  - Verified `verify-phase-g.mjs` with `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` unset (`401` unauth, `201` trainee password login, `403` trainee on `/admin/logins`, `201` admin login, `200` admin paginated `/admin/logins` returning `PASSWORD` events with no `password`/`googleId` fields)
  - *Manual items remaining:* real Google OAuth login writing a `GOOGLE` `LoginEvent` row, and real Google Sheet sync after configuring `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON`

- Phase G schema & generated client (committed separately at `be776f2`):
  - Checked `git show --stat 43a6c99` and confirmed `backend/prisma/schema.prisma` and the 9 shared `backend/src/generated/prisma/*` files were omitted from `43a6c99`
  - Committed `be776f2` (`Phase G schema and generated client`) containing only `LoginMethod`, `LoginEvent`, `SheetSyncState`, `User.loginEvents`, and the regenerated Prisma client
  - Verified on `be776f2` alone: `backend` build (exit 0), `backend` tests (`17/17` files, `104/104` tests), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (42/42 static pages, `ƒ Middleware 34.3 kB`)
- Profile fields saved to database (committed separately at `2a10e3f`):
  - Added nullable `phone` and `fitnessGoal` columns to `User` (`20261229040500_add_user_phone_and_fitness_goal`), exposed them in `SAFE_USER_SELECT`, `UpdateMeDto`, and `UsersService.updateMe` (empty string maps to `null`), wired `traineeService.updateProfile` to `PATCH /api/v1/users/me`, hydrated them in `authService.ts`, and removed the temporary client-side notice in `SettingsPanel.tsx`
  - Verified on `2a10e3f`: `backend` build (exit 0), `backend` tests (`17/17` files, `105/105` tests), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (42/42 static pages, `ƒ Middleware 34.3 kB`)
  - Restarted backend (`http://localhost:3001` -> `200 {"authenticated":false,"user":null}`) and frontend (`http://localhost:3000/login` -> `200`)
  - Verified Settings persistence in `webview_browser` at `1280x800` and `375x812` (`0` console errors, `0` horizontal overflow): updated name, phone, and fitness goal, saved (`"Changes saved to your account."`), reloaded at both viewports, confirmed all values persisted in PostgreSQL (`profile_check_ui@example.com` row verified and deleted afterwards)

- Phase H: Navigation and User Experience (complete — awaiting Approval Gate H)
  - Added `src/components/navigation/navHelpers.ts` (`isNavItemActive`, `buildBreadcrumbs`) and `src/components/navigation/navHelpers.test.mjs` (`4/4` tests passing via `node --test`: active link highlight, breadcrumbs, all 4 role menus from `portalNav.ts`, and `PortalShell` accessibility wiring)
  - Added `src/components/ui/ListStates.tsx` (`ListLoadingState`, `ListErrorState`) and wired `isHydrated` loading states into all 7 session-backed list pages (`/trainee/trainers`, `/brand/products`, `/brand/orders`, `/brand/customers`, `/trainer/bookings`, `/admin/verifications`, `/admin/products`)
  - Updated `src/components/layouts/PortalShell.tsx` (preserving existing `#080B16`/`#101522`/`#29232A`/`#FF8A00` colors, fonts, and layout):
    - Added header Logout button alongside user name and role across all 4 portals (desktop & mobile)
    - Added `Breadcrumb` navigation (`aria-label="Breadcrumb"`) above main content
    - Added `aria-current="page"` on active sidebar/drawer links and `Escape` / `aria-expanded` / `aria-controls` / `role="dialog"` / `aria-modal="true"` on the mobile menu drawer
  - Verified `node --test src/components/navigation/navHelpers.test.mjs` (`4/4` passed), `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (42/42 static pages, `ƒ Middleware 34.3 kB`)
  - Verified all 4 portals (`trainee`, `trainer`, `brand`, `admin`) in `webview_browser` at `1280x800` and `375x812` (`0` console errors, `0` horizontal overflow, mobile menu open/close verified on all 4, header user name/role/logout verified, breadcrumbs & active link verified, `/admin/logins` showed all 4 `PASSWORD` sign-ins); cleaned up all 4 synthetic test accounts afterwards

- Phase D: Render Deployment Preparation (committed; awaiting Approval Gate D1 before Render Blueprint creation)
  - Added `render.yaml` Blueprint (`fitqora-db` free Postgres, `fitqora-api` free Node 22 single-instance web service with `/api/v1/auth/session` health check and `npx prisma migrate deploy && npm run start:prod`, `fitqora-web` free Node 22 web service, all secrets marked `sync: false`)
  - Added `/api/:path*` rewrite proxy in `next.config.ts` targeting `BACKEND_URL` and updated `src/services/apiClient.ts`, `src/app/login/page.tsx`, and `src/app/register/page.tsx` to use relative `/api/*` paths so `fitqora_access_token` is a first-party `httpOnly` cookie
  - Updated root `.env.example` and `backend/.env.example` with the complete list of variable names/placeholders only
  - Added Render setup, env vars, CORS, single-instance lock constraint, cost estimate, free-plan limits, and rollback steps to `docs/FINAL_DOCUMENTATION.md`
  - Verified `npx.cmd tsc --noEmit` (exit 0), `npm.cmd run lint` (0 warnings/errors), `npm.cmd run build` (42/42 static pages, `ƒ Middleware 34.3 kB`) with `NEXT_PUBLIC_API_URL=""`
  - Verified `verify-phase-d-proxy.mjs` (`5/5` passed in production mode via same-origin `http://localhost:3000/api/*` proxy)
  - Fixed `render.yaml` build commands to use `npm ci --include=dev` on both `fitqora-api` and `fitqora-web` (`b26e332`) because `NODE_ENV=production` skips `devDependencies` during build
- Phase E: Live Verification on Render (automated live API + browser checks PASS; manual items noted below — awaiting Approval Gate E)
  - Live URLs: `https://fitqora-web.onrender.com` (frontend), `https://fitqora-api.onrender.com` (backend)
  - PR: https://github.com/hari1769/FITQORA/pull/1 (`fix/full-stack-stabilization` -> `main`, not merged)
  - Verified live via `verify-phase-e-live.mjs`: `401` on all 4 protected endpoints, register `201` with first-party `HttpOnly; Secure` cookie, duplicate email `409`, role assignment `200` + second change `409`, logout `200` + login `201` (`TRAINEE`), trainee RBAC `403` on admin APIs + `307` on `/admin/dashboard`, Settings `PATCH`/`GET` persisted in Render Postgres, live Gemini `200` general answer + all 3 medical refusals (symptoms, injury, medication), synthetic user deleted (`200`)
  - Caught live config issue: `GOOGLE_CALLBACK_URL` on Render currently contains placeholder `https://<your-frontend-domain>/api/v1/auth/google/callback` (must be updated to `https://fitqora-web.onrender.com/api/v1/auth/google/callback`)
  - Verified live browser (`webview_browser`) on `https://fitqora-web.onrender.com` at `1280x800` & `375x812`: `/`, `/login`, `/register`, `/admin/login` HTTP `200`, `/admin/dashboard` -> `/admin/login`, `0` console errors, `0` failed requests, `0` horizontal overflow

## In Progress
- **Stopped at APPROVAL GATE E** — awaiting user confirmation of manual Render items (`GOOGLE_CALLBACK_URL` fix, one-time `npm run seed` + removing `ADMIN_PASSWORD`, Google Sign-In/Sheet checks) and approval to merge PR #1 into `main`

## Pending
- Phase E: Live Verification on Render (after user creates Render Blueprint and shares live URLs)
  - **Deployment checklist (Google Sign-In):** On Render, set `GOOGLE_CALLBACK_URL` to the **frontend** domain (`https://<frontend-domain>/api/v1/auth/google/callback`), because the frontend will proxy `/api/*` to the backend. Do **not** use the backend domain. Add that exact frontend callback URL to Google Cloud Console Authorized redirect URIs.
  - **Deployment checklist (Google Sheets sync):** Set `GOOGLE_SHEET_ID` and `GOOGLE_SERVICE_ACCOUNT_JSON` on Render; run **one backend instance** only (or move the single-flight lock to PostgreSQL advisory locks before scaling out).
- Phase E: Verify and Document (`docs/FINAL_DOCUMENTATION.md` update)
- Optional manual check on desktop browser with hardware mic/TTS voices and a browser without `SpeechRecognition` (e.g., Firefox) for the `!SpeechRecognitionCtor` branch
- Optional: push `fix/full-stack-stabilization` to `origin` after user confirms

## Known Errors / Notes
- Windows PowerShell blocks `npm.ps1` due to execution policy; use `npm.cmd` / `npx.cmd`.
- Default Windows `git` SSL backend (`schannel`) fails with `SEC_E_UNTRUSTED_ROOT`; clone used `-c http.sslBackend=openssl` without disabling `http.sslVerify`.
- `.git/` writes are blocked in the standard sandbox and must run outside the sandbox.
- `npm` prints `install-scripts` warnings for `@prisma/engines@7.10.1`, `bcrypt@6.0.0`, `prisma@7.10.1`, and `postinstall` prints `Unknown command "skills"` (exits 0); runtime `bcrypt` and `PrismaClient` both confirmed working against PostgreSQL.
- `npm audit` vulnerabilities remain untouched (no `npm audit fix` run per instructions).
- `backend/prisma7.config.ts` and `backend/prisma.config.ts` are duplicates (left untouched per strict rule #1).

## Files Changed (Phase 2)
- `backend/.env.example` (created)
- `backend/package.json` & `backend/package-lock.json` (added `class-validator`, `class-transformer`)
- `backend/src/main.ts` (added global `ValidationPipe`)
- `backend/src/app.module.ts` (registered `UsersModule`)
- `backend/src/auth/auth.module.ts` (registered `PassportModule`, `JwtStrategy`, `JwtAuthGuard`)
- `backend/src/auth/auth.controller.ts` (switched to `RegisterDto` and `LoginDto`)
- `backend/src/auth/dto/register.dto.ts` (created)
- `backend/src/auth/dto/login.dto.ts` (created)
- `backend/src/auth/jwt.strategy.ts` (created)
- `backend/src/auth/jwt-auth.guard.ts` (created)
- `backend/src/users/users.module.ts` (created)
- `backend/src/users/users.controller.ts` (created)
- `backend/src/users/users.service.ts` (created)
- `backend/src/users/dto/update-me.dto.ts` (created)
- `backend/src/auth/auth.controller.spec.ts` (fixed mocks + added tests)
- `backend/src/auth/auth.service.spec.ts` (fixed mocks + added tests)
- `backend/src/auth/dto/auth-dto.spec.ts` (created)
- `backend/src/auth/jwt.strategy.spec.ts` (created)
- `backend/src/users/users.controller.spec.ts` (created)
- `backend/src/users/users.service.spec.ts` (created)
- `docs/PROGRESS.md` (updated)

## Run Commands (Phase 2)
- `npx.cmd prisma migrate status` (exit 0; after DB auth fixed, `fitqora` created & migration `20261222123240_create_user` applied -> `Database schema is up to date!`)
- Baseline runtime HTTP script against `dist/main.js` (exit 0; register 201, dup 409, login 201, wrong pw 401, empty body 500/500)
- `npm.cmd --prefix backend install class-validator class-transformer` (exit 0)
- `npm.cmd --prefix backend run build` (exit 0)
- `npm.cmd --prefix backend test` (exit 0; 7/7 files, 32/32 tests)
- `npm.cmd --prefix backend run lint` (exit 0; 0 warnings, 0 errors)
- Phase 2 live HTTP verification script against `dist/main.js` (exit 0; 30/30 passed, 0 failures)

## Files Changed (Phase A)
- `backend/prisma/schema.prisma`, `backend/prisma/migrations/20261227133756_add_roles_and_profiles/migration.sql`, `backend/src/generated/prisma/*`
- `backend/src/main.ts`, `backend/src/app.module.ts`, `backend/src/common/transforms.ts`
- `backend/src/auth/auth-cookie.ts`, `backend/src/auth/auth.controller.ts`, `backend/src/auth/auth.service.ts`, `backend/src/auth/jwt.strategy.ts`
- `backend/src/users/dto/update-role.dto.ts`, `backend/src/users/users.controller.ts`, `backend/src/users/users.service.ts`
- `backend/src/profiles/*` (`profiles.module.ts`, `profiles.controller.ts`, `profiles.service.ts`, `dto/upsert-trainer-profile.dto.ts`, `dto/upsert-brand-profile.dto.ts`, specs)
- `backend/src/auth/*.spec.ts`, `backend/src/users/*.spec.ts`
- `src/services/apiClient.ts`, `src/services/authService.ts`, `src/services/trainerService.ts`, `src/services/brandService.ts`
- `src/context/SessionContext.tsx`, `src/components/layouts/PortalShell.tsx`, `src/components/shared/CredentialUploadView.tsx`
- `src/app/login/page.tsx`, `src/app/role-selection/page.tsx`, `src/app/trainer/register/page.tsx`, `src/app/brand/register/page.tsx`
- `docs/PROGRESS.md`

## Run Commands (Phase A)
- `npx.cmd prisma migrate status` (pre-check: exit 0, `Database schema is up to date!`)
- `npx.cmd prisma migrate dev --name add_roles_and_profiles` & `npx.cmd prisma generate` (exit 0; `2 migrations found`, `Database schema is up to date!`)
- `npx.cmd tsc --noEmit` (exit 0)
- `npm.cmd run lint` (exit 0, 0 warnings/errors)
- `npm.cmd run build` (exit 0, 41/41 pages)
- `npm.cmd --prefix backend run build` (exit 0)
- `npm.cmd --prefix backend run lint` (exit 0, 0 warnings/errors on 46 files)
- `npm.cmd --prefix backend test` (exit 0, 9/9 files, 50/50 tests)
- `verify-phase-a.mjs` against `dist/main.js` (exit 0, 11/11 passed)

## Files Changed (Phase B)
- `backend/.env.example`
- `backend/package.json`
- `backend/src/app.module.ts`
- `backend/src/auth/auth.module.ts`
- `backend/src/auth/roles.decorator.ts` (created)
- `backend/src/auth/roles.guard.ts` (created)
- `backend/src/auth/roles.guard.spec.ts` (created)
- `backend/src/admin/admin.module.ts` (created)
- `backend/src/admin/admin.controller.ts` (created)
- `backend/src/admin/admin.controller.spec.ts` (created)
- `backend/src/admin/admin.service.ts` (created)
- `backend/src/admin/admin.service.spec.ts` (created)
- `backend/src/prisma/seed.ts` (created)
- `backend/src/prisma/seed.spec.ts` (created)
- `src/middleware.ts` (created)
- `src/services/authService.ts`
- `src/services/adminService.ts`
- `src/context/SessionContext.tsx`
- `src/app/admin/login/page.tsx`
- `src/app/admin/(portal)/dashboard/page.tsx`
- `src/app/admin/(portal)/users/page.tsx`
- `docs/PROGRESS.md`

## Run Commands (Phase B)
- `npx.cmd tsc --noEmit` (exit 0)
- `npm.cmd run lint` (exit 0, 0 warnings/errors)
- `npm.cmd run build` (exit 0, 41/41 pages, `ƒ Middleware 34.3 kB`)
- `npm.cmd --prefix backend run build` (exit 0)
- `npm.cmd --prefix backend run lint` (exit 0, 0 warnings/errors on 56 files)
- `npm.cmd --prefix backend test` (exit 0, 13/13 files, 68/68 tests)
- `npm.cmd --prefix backend run seed` (run twice: exit 0 both times; created then skipped)
- `verify-phase-b.mjs` against `backend/dist/main.js` & `next start -p 3000` (exit 0, 14/14 passed)
- `webview_browser` Phase B E2E check at `1280x800` & `375x812` (exit 0, all steps passed, 0 console errors)

## Files Changed (Phase C)
- `backend/.env.example`
- `backend/prisma/schema.prisma`, `backend/prisma/migrations/20261228113922_add_assistant_chat_log/migration.sql`, `backend/src/generated/prisma/*`
- `backend/src/app.module.ts`
- `backend/src/assistant/assistant.constants.ts` (created)
- `backend/src/assistant/assistant.module.ts` (created)
- `backend/src/assistant/assistant.controller.ts` (created)
- `backend/src/assistant/assistant.controller.spec.ts` (created)
- `backend/src/assistant/assistant.service.ts` (created)
- `backend/src/assistant/assistant.service.spec.ts` (created)
- `backend/src/assistant/dto/assistant-chat.dto.ts` (created)
- `src/app/layout.tsx`
- `src/components/assistant/FloatingAssistant.tsx` (created)
- `src/services/assistantService.ts` (created)
- `docs/PROGRESS.md`

## Run Commands (Phase C)
- `npx.cmd prisma migrate dev --name add_assistant_chat_log` & `npx.cmd prisma generate` (exit 0; `3 migrations found`, `Database schema is up to date!`)
- `npx.cmd tsc --noEmit` (exit 0)
- `npm.cmd run lint` (exit 0, 0 warnings/errors)
- `npm.cmd run build` (exit 0, 41/41 pages)
- `npm.cmd --prefix backend run build` (exit 0)
- `npm.cmd --prefix backend run lint` (exit 0, 0 warnings/errors on 64 files)
- `npm.cmd --prefix backend test` (exit 0, 15/15 files, 81/81 tests)
- `verify-phase-c-503.mjs` against `backend/dist/main.js` (exit 0, 4/4 passed with both `GEMINI_API_KEY` and `ANTHROPIC_API_KEY` unset)
- `verify-phase-c-live.mjs` against `backend/dist/main.js` with `gemini-3.5-flash-lite` (exit 0, 5/5 passed, 5 rows persisted in `AssistantChatLog`)
- `webview_browser` Phase C check at `1280x800` & `375x812` — pre-key `503` UI & live `200` Gemini answers (exit 0, 0 console errors, 0 horizontal overflow)

## Exact Next Step
Wait for user approval at APPROVAL GATE E before merging PR #1 into `main`.

## Files Changed (Phase D)
- `render.yaml` (created)
- `next.config.ts`
- `.env.example`
- `backend/.env.example`
- `src/services/apiClient.ts`
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `docs/FINAL_DOCUMENTATION.md`
- `docs/PROGRESS.md`

## Files Changed (Phase H)
- `src/components/navigation/navHelpers.ts` (created)
- `src/components/navigation/navHelpers.test.mjs` (created)
- `src/components/ui/ListStates.tsx` (created)
- `src/components/layouts/PortalShell.tsx`
- `src/app/trainee/trainers/page.tsx`
- `src/app/brand/(portal)/products/page.tsx`
- `src/app/brand/(portal)/orders/page.tsx`
- `src/app/brand/(portal)/customers/page.tsx`
- `src/app/trainer/(portal)/bookings/page.tsx`
- `src/app/admin/(portal)/verifications/page.tsx`
- `src/app/admin/(portal)/products/page.tsx`
- `docs/PROGRESS.md`

## Files Changed (Phase G)
- `backend/.env.example`
- `backend/package.json` & `backend/package-lock.json`
- `backend/prisma/migrations/20261229041500_add_login_event/migration.sql` (created)
- `backend/prisma/migrations/20261229041501_add_sheet_sync_state/migration.sql` (created)
- `backend/src/sheets/sheet-sync.module.ts` (created)
- `backend/src/sheets/sheet-sync.service.ts` (created)
- `backend/src/sheets/sheet-sync.service.spec.ts` (created)
- `backend/src/auth/auth.module.ts`
- `backend/src/auth/auth.service.ts`
- `backend/src/auth/auth.service.spec.ts`
- `backend/src/admin/dto/get-logins-query.dto.ts` (created)
- `backend/src/admin/admin.controller.ts` & `backend/src/admin/admin.controller.spec.ts`
- `backend/src/admin/admin.service.ts` & `backend/src/admin/admin.service.spec.ts`
- `backend/src/generated/prisma/models/LoginEvent.ts` & `SheetSyncState.ts` (created)
- `src/services/adminService.ts`
- `src/components/navigation/portalNav.ts`
- `src/app/admin/(portal)/logins/page.tsx` (created)
- `docs/FINAL_DOCUMENTATION.md`
- `docs/PROGRESS.md`
- *(Note: `backend/prisma/schema.prisma` and shared `backend/src/generated/prisma/*` files also carry the held uncommitted `phone`/`fitnessGoal` change, so they are left unstaged with the held profile files to avoid mixing commits.)*

## Files Changed (Phase F)
- `backend/.env.example`
- `backend/package.json` & `backend/package-lock.json`
- `backend/prisma/schema.prisma`, `backend/prisma/migrations/20261229033500_add_google_id_and_nullable_password/migration.sql`, `backend/src/generated/prisma/*`
- `backend/src/auth/google.strategy.ts` (created)
- `backend/src/auth/google.strategy.spec.ts` (created)
- `backend/src/auth/google-auth.guard.ts` (created)
- `backend/src/auth/auth.module.ts`
- `backend/src/auth/auth.service.ts`
- `backend/src/auth/auth.service.spec.ts`
- `backend/src/auth/auth.controller.ts`
- `backend/src/auth/auth.controller.spec.ts`
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `docs/PROGRESS.md`

## Run Commands (Phase F)
- `npm.cmd --prefix backend install passport-google-oauth20` & `npm.cmd --prefix backend install -D @types/passport-google-oauth20` (exit 0)
- `npx.cmd prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` (exit 0)
- `npx.cmd prisma migrate deploy` & `npx.cmd prisma migrate status` (exit 0; `4 migrations found`, `Database schema is up to date!`)
- `npx.cmd prisma generate` (exit 0)
- `npx.cmd tsc --noEmit` (exit 0)
- `npm.cmd run lint` (exit 0, 0 warnings/errors)
- `npm.cmd run build` (exit 0, 41/41 pages, `ƒ Middleware 34.3 kB`)
- `npm.cmd --prefix backend run build` (exit 0)
- `npm.cmd --prefix backend run lint` (exit 0, 0 warnings/errors on 67 files)
- `npm.cmd --prefix backend test` (exit 0, 16/16 files, 97/97 tests)
- `verify-phase-f.mjs` against `backend/dist/main.js` (exit 0, 5/5 passed: `503` unset, `302` Google OAuth URL set, callback error & invalid code redirects without `Set-Cookie`)
