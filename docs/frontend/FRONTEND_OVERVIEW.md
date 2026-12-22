# FITQORA — Frontend Overview

## 1. Purpose
**FITQORA** is a cross-platform fitness ecosystem web frontend built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. It serves four distinct user portals:

1. **Trainee** (`/trainee/*`) — Workout tracking, strength curriculum, progress metrics, trainer discovery, and gear browsing.
2. **Trainer** (`/trainer/*`) — Coach onboarding, credential submission, weekly availability calendar, training packages, and client bookings.
3. **Brand / Seller** (`/brand/*`) — Brand onboarding, storefront product management priced in Indian Rupees (`₹` / INR), order tracking, and buyer overview.
4. **Admin** (`/admin/*`) — Strictly isolated administrative login, verification queue (`pending` / `in_review` / `verified` / `rejected`), user directory, catalog moderation, and platform analytics.

---

## 2. Verified Repository Stack (`package.json` & `package-lock.json`)

| Dependency | Declared Range | Locked Version | Status |
| :--- | :--- | :--- | :--- |
| `next` | `^15.3.3` | `15.5.31` | Implemented |
| `react` | `^19.1.0` | `19.3.1` | Implemented |
| `react-dom` | `^19.1.0` | `19.3.1` | Implemented |
| `typescript` | `^5.8.3` | `5.9.3` | Implemented (`strict: true`) |
| `tailwindcss` | `^4.1.8` | `4.3.5` | Implemented |
| `@tailwindcss/postcss` | `^4.1.8` | `4.3.5` | Implemented |
| `lucide-react` | `^0.511.0` | `0.511.0` | Implemented |
| `eslint` | `^9.28.0` | `9.39.5` | Implemented |
| `eslint-config-next` | `^15.3.3` | `15.5.31` | Implemented |

### Planned / Not Yet Present in Repository
- **Mobile App**: React Native, Expo, and NativeWind are planned for future cross-platform expansion but are **not installed** in this web repository.
- **Backend & Infrastructure**: FastAPI, PostgreSQL, AWS, Docker, and GitHub Actions CI/CD are **not present** in this repository.
- **Automated Test Runner**: No Jest, Vitest, React Testing Library, or Playwright dependencies are installed yet.

---

## 3. Repository & Team Ownership Context

- **Remote**: `https://github.com/kishore3102006/fitqora-frontend2.git`
- **Current Git Branch**: `main` (`feature/kishore-frontend` and `develop` are not yet created on remote).

| Team Member | Primary Responsibility |
| :--- | :--- |
| **Kishore** | UI/UX architecture, pages, shared UI components, responsive layouts, frontend documentation |
| **Kaviya** | Frontend REST API integration (`src/services/*`), wiring `NEXT_PUBLIC_API_BASE_URL`, error handling |
| **Jacklin** | FastAPI backend services, PostgreSQL database schema, authentication, REST API contracts |
| **Hariharan** | AWS cloud infrastructure, Docker containerization, environment configuration, CI/CD |

---

## 4. Current Runtime Mode
- **Client-Side Preview Persistence**: All runtime state is currently stored temporarily in React Context (`src/context/SessionContext.tsx`) backed by `window.sessionStorage` (`fitqora_client_preview_state_v1`).
- **Zero Pre-Seeded Data**: No fake users, trainers, brands, products, orders, or transactions are seeded; all portals initialize with explicit empty states (`"No trainers available."`, `"No products listed yet."`, `"No bookings found."`, `"No transactions available."`, `"No verification requests."`).
- **Currency Standard**: All monetary values use Indian Rupees (`INR` / `₹`) formatted via `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` in `src/utils/currency.ts`.
