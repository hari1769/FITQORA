# FitQora Progress Tracker

## Branch
`fix/full-stack-stabilization` (branched from `main` at `26ddf7c`)

## Completed
- Cloned `https://github.com/hari1769/FITQORA.git` with `git -c http.sslBackend=openssl clone https://github.com/hari1769/FITQORA.git .` (without setting `http.sslVerify=false`)
- Confirmed `docs/PROGRESS.md` did not exist on `main`
- Created `docs/PROMPT.md` with full prompt and approval amendments
- Created `docs/PROGRESS.md`
- Phase 1: Build Errors
  - Audited entire repo with `git grep -n -E "^(<<<<<<<|=======|>>>>>>>)"` and verified both conflict halves were identical in all 6 files (`package-lock.json` confirmed via Node comparison)
  - Resolved merge conflict markers in:
    - `package.json`
    - `package-lock.json` (6383 clean lines, valid JSON verified via `JSON.parse`)
    - `tsconfig.json`
    - `next.config.ts`
    - `eslint.config.mjs`
    - `postcss.config.mjs`
  - Excluded `"backend"` in frontend `tsconfig.json` (`"exclude": ["node_modules", "backend"]`)
  - Confirmed zero remaining conflict markers (`git grep` exit code 1)
  - Installed frontend dependencies (`npm.cmd ci`, 326 packages added, exit 0)
  - Installed backend dependencies (`npm.cmd --prefix backend ci`, 532 packages added, exit 0)
  - Frontend build passed (`npm.cmd run build`, exit 0, compiled in 16.3s, lint & type-check passed, 41/41 static pages generated)
  - Frontend typecheck passed (`npx.cmd tsc --noEmit`, exit 0)
  - Backend build passed (`npm.cmd --prefix backend run build`, exit 0)

## In Progress
- None (stopped after Phase 1 awaiting approval to start Phase 2, per approval amendment #4)

## Pending
- Phase 2: Backend Errors (DTOs, `class-validator`, global `ValidationPipe`, password rule >= 6 matching frontend, JWT guard, `GET`/`PATCH`/`DELETE /api/v1/users/me` without password, unit test mocks & new tests)
- Phase 3: Connect Frontend (CORS env var, backend port 3001 / frontend 3000, `authService.ts` real API calls via `NEXT_PUBLIC_API_URL`, token storage/header/clear on logout or 401, form error display, disable admin login with clear message, require valid email at login and change only that label & placeholder; keep existing role selection in browser and list under limitations)
- Phase 4: Verify (test every page & button in browser including mobile width, fix console errors/failed requests, list browser-only features)
- Phase 5: Deploy to AWS (propose cheapest setup with estimated cost and await approval before creating any resource)
- Final Documentation: `docs/FINAL_DOCUMENTATION.md`

## Known Errors / Notes
- Windows PowerShell blocks `npm.ps1` due to execution policy; use `npm.cmd` / `npx.cmd`.
- Default Windows `git` SSL backend (`schannel`) fails with `SEC_E_UNTRUSTED_ROOT`; clone used `-c http.sslBackend=openssl` without disabling `http.sslVerify`.
- `.git/` writes are blocked in the standard sandbox and must run outside the sandbox.
- During `npm.cmd --prefix backend ci`, `postinstall` ran `prisma skills sync || exit 0` and printed `Unknown command "skills"` (exited 0 due to `|| exit 0`). Not modified in Phase 1 per strict rule #1.
- During `npm.cmd --prefix backend ci`, npm printed `install-scripts` warning for `@prisma/engines@7.10.1`, `bcrypt@6.0.0`, and `prisma@7.10.1` (not yet approved under `allowScripts`). Check in Phase 2 when running tests/runtime.
- `npm audit` reported 2 vulnerabilities in frontend (1 moderate, 1 high) and 11 in backend (4 low, 1 moderate, 6 high); packages were not upgraded per strict rule #1.

## Files Changed
- `docs/PROMPT.md` (created)
- `docs/PROGRESS.md` (created/updated)
- `package.json` (merge conflict markers removed)
- `package-lock.json` (merge conflict markers removed)
- `tsconfig.json` (merge conflict markers removed; `"backend"` added to `exclude`)
- `next.config.ts` (merge conflict markers removed)
- `eslint.config.mjs` (merge conflict markers removed)
- `postcss.config.mjs` (merge conflict markers removed)

## Run Commands
- `git -c http.sslBackend=openssl clone https://github.com/hari1769/FITQORA.git .` (exit 0)
- `git grep -n -E "^(<<<<<<<|=======|>>>>>>>)"` before fix (exit 0, 6 files found)
- `git checkout -b fix/full-stack-stabilization` (exit 0)
- `node -e "..."` (compare & resolve `package-lock.json`, exit 0, 6383 lines)
- `git grep -n -E "^(<<<<<<<|=======|>>>>>>>)"` after fix (exit 1, 0 matches)
- `npm.cmd ci` (exit 0)
- `npm.cmd --prefix backend ci` (exit 0)
- `npm.cmd run build` (exit 0)
- `npm.cmd --prefix backend run build` (exit 0)
- `npx.cmd tsc --noEmit` (exit 0)

## Exact Next Step
Wait for user approval of Phase 1 results, then begin Phase 2: Backend Errors (read remaining backend files, install `class-validator` and `class-transformer` in `backend/`, implement validation DTOs, global `ValidationPipe`, `JwtAuthGuard`, `/api/v1/users/me` GET/PATCH/DELETE, fix failing unit tests, add new unit tests, and create `backend/.env.example`).
