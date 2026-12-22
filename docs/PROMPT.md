ROLE
You are a senior full-stack and DevOps engineer. Take FitQora from its current state to a deployed, working, documented app.

PROJECT
- Frontend: Next.js 15, React 19, Tailwind (repo root)
- Backend: NestJS, Prisma 7, PostgreSQL (/backend)
- Hosting: AWS

STRICT RULES
1. Fix only the problems listed below. Do not redesign UI, rename files, refactor, or upgrade packages.
2. These already work and must keep working: backend build, startup, database connection, register, login, duplicate email (409), wrong password (401).
3. Read the related code before editing. First show me a short plan and wait for approval.
4. Work on a new Git branch and commit after each phase.
5. Never hardcode or commit secrets. Use .env and provide .env.example.
6. Never fake a result, skip a test, or ignore type errors to make something pass.

PROGRESS TRACKING (mandatory)
- If docs/PROGRESS.md exists, read it and continue from the next step without repeating finished work
- Otherwise, before changing any code, save this full prompt as docs/PROMPT.md and create docs/PROGRESS.md with: completed, in progress, pending, known errors, files changed, run commands, and the exact next step
- Update and commit PROGRESS.md after every fix
- If you are near a usage or context limit, stop coding, update PROGRESS.md, write the final documentation for the work done so far, and commit

PHASE 1: BUILD ERRORS
- Resolve merge conflict markers in package.json, package-lock.json, tsconfig.json, next.config.ts, eslint.config.mjs, postcss.config.mjs
- Exclude "backend" in the frontend tsconfig.json
- Done when: frontend and backend builds both pass

PHASE 2: BACKEND ERRORS
- Empty input returns 500: must return 400
- Bad email, empty name or short password creates an account: must return 400 (DTOs, class-validator, global ValidationPipe, password rule matching the frontend)
- No token check: add a JWT guard; missing or invalid token returns 401
- No CRUD: add only GET, PATCH, DELETE /api/v1/users/me for the logged-in user, never returning the password
- 2 of 3 unit tests fail: add the missing mocks
- Done when: all tests pass, including new tests for the cases above

PHASE 3: CONNECT FRONTEND
- Enable CORS for the frontend URL from an env variable
- Run the backend on port 3001, frontend on 3000
- Make authService.ts call the real register and login APIs using NEXT_PUBLIC_API_URL
- Store the token, send it on protected requests, clear it on logout or 401
- Show API errors in the existing form message areas
- Admin login currently accepts any password: disable it with a clear message, as the backend has no admin role yet
- Done when: register, login, refresh and logout work, and a wrong password is rejected

PHASE 4: VERIFY
- Test every page and button in the browser, including mobile width
- Fix console errors and failed requests
- List any features that still store data only in the browser; do not build them

PHASE 5: DEPLOY TO AWS
- Propose the cheapest suitable setup with estimated cost, and wait for my approval before creating any resource
- Use managed PostgreSQL, HTTPS, and production env variables
- Run: npx prisma migrate deploy
- Test register and login on the live URL
- Give me the deployment and rollback steps

AFTER EACH PHASE
Report: files changed, commands run, pass/fail with evidence, and what remains. Stop if a phase fails.

FINAL DOCUMENTATION (after Phase 5, or when work stops early)
Create docs/FINAL_DOCUMENTATION.md covering:
1. Project overview and tech stack
2. Folder structure and architecture
3. Local setup and environment variables (names only)
4. Database schema and migrations
5. API endpoints with request, response and error examples
6. Errors found and how each was fixed
7. Test results, with evidence
8. AWS deployment, rollback steps and cost
9. Limitations and pending work
Document only what actually exists and works. Mark anything untested or unfinished.

---

APPROVAL AMENDMENTS (2026-12-22)
1. Do not download the tarball. Fix the Git certificate error and do a proper clone using:
   git -c http.sslBackend=openssl clone <repo-url>
   Never set http.sslVerify=false. If it still fails, stop and show the exact error.
2. The login form accepts "Email or phone", but the backend supports only email. Require a valid email at login and change only that label and placeholder.
3. The backend does not store user roles. Keep the existing role selection in the browser and list it under limitations.
4. Stop after Phase 1 and show me the build results before Phase 2.
