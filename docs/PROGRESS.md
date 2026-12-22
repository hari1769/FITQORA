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

## In Progress
- Phase 3 live verification stopped before Phase 4 (Checks 5 and 7 could not be tested in `webview_browser`)

## Pending
- Phase 3 remaining browser checks (5: invalid stored token cleared, 7: submit disabled while request running) if tested outside `webview_browser` restrictions
- Phase 4: Verify (test every page & button in browser including mobile width, fix console errors/failed requests, list browser-only features)
- Phase 5: Deploy to AWS (propose cheapest setup with estimated cost and await approval before creating any resource)
- Final Documentation: `docs/FINAL_DOCUMENTATION.md`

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

## Exact Next Step
Stopped before Phase 4 because Phase 3 checks #5 (invalid stored token cleared) and #7 (submit disabled while request running) could not be tested in `webview_browser` (no `page.evaluate`, `page.route`, or direct `localStorage` access). Await user instructions on whether to verify #5/#7 manually or proceed to Phase 4.
