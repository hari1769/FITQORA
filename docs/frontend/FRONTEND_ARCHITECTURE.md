# FITQORA — Frontend Architecture

## 1. Architectural Pattern
The frontend follows a layered **Next.js App Router** architecture with strict separation between:
1. **Presentation & Routing** (`src/app/**`) — App Router pages, route groups (`(portal)`), loading/error boundaries.
2. **Reusable UI & Layouts** (`src/components/**`) — Stateless UI primitives, portal shells, role guards, and shared domain views.
3. **Client State & Orchestration** (`src/context/SessionContext.tsx`) — Session hydration, state mutations, and temporary `sessionStorage` persistence.
4. **REST-Ready Service Layer** (`src/services/**`) — Typed service adapters decoupled from UI components via `ApiResponse<T>` and `restClient`.
5. **Domain Types & Pure Utilities** (`src/types/index.ts`, `src/utils/**`) — Strict TypeScript models, INR currency formatting, and form validators.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    Browser["Browser Client (Next.js App Router)"]
    RG["RoleGuard (src/components/common/RoleGuard.tsx)"]
    Shell["PortalShell / OnboardingHeader"]
    Pages["App Router Pages (src/app/**)"]
    Shared["Shared Views & UI Primitives (src/components/**)"]
    Ctx["SessionContext (src/context/SessionContext.tsx)"]
    Store["window.sessionStorage (fitqora_client_preview_state_v1)"]
    Services["Domain Services (src/services/*.ts)"]
    Client["restClient (src/services/apiClient.ts)"]
    Backend["Future FastAPI REST API (Pending Integration)"]

    Browser --> Pages
    Pages --> RG
    RG --> Shell
    Shell --> Shared
    Pages --> Ctx
    Shared --> Ctx
    Ctx <--> Store
    Ctx --> Services
    Services --> Client
    Client -. "Currently executeLocal()" .-> Services
    Client -. "Target: NEXT_PUBLIC_API_BASE_URL" .-> Backend
```

---

## 3. Directory Structure

```text
fitqora frontend/
├── docs/
│   └── frontend/                     # Frontend & handoff documentation
├── public/
│   └── images/
│       ├── fitqora-logo.png          # Primary FQ brand emblem
│       ├── fitqora-mark.svg          # SVG mark fallback
│       ├── hero-athlete.svg          # Vector hero fallback
│       └── hero-fitness.jpg          # Optimized 1344x756 hero photo (~70 KB)
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Root layout wrapping SessionProvider
│   │   ├── loading.tsx               # Root suspense skeleton
│   │   ├── error.tsx                 # Client error boundary
│   │   ├── not-found.tsx             # 404 fallback page
│   │   ├── page.tsx                  # Landing page (/)
│   │   ├── login/page.tsx            # Public user login
│   │   ├── register/page.tsx         # Public user signup
│   │   ├── role-selection/page.tsx   # Trainee / Trainer / Brand selector
│   │   ├── credential-upload/        # Shared credential upload screen
│   │   ├── verification-success/     # Verification submission confirmation
│   │   ├── settings/                 # Role-based settings redirect
│   │   ├── products/                 # Public product list & [id] detail
│   │   ├── workouts/                 # Public workout catalog & strength plan
│   │   ├── trainee/                  # Protected Trainee portal
│   │   ├── trainer/                  # Trainer onboarding + protected (portal)
│   │   ├── brand/                    # Brand onboarding + protected (portal)
│   │   └── admin/                    # Isolated Admin login + protected (portal)
│   ├── components/
│   │   ├── common/                   # BrandLogo, HeroVisual, PreviewNotice, RoleGuard
│   │   ├── layouts/                  # OnboardingHeader, PortalShell
│   │   ├── navigation/               # portalNav.ts
│   │   ├── shared/                   # CredentialUploadView, ProductDetailView, SettingsPanel
│   │   └── ui/                       # Button, Card, EmptyState, InputField, StatCard, StatusBadge
│   ├── context/
│   │   └── SessionContext.tsx
│   ├── services/
│   │   ├── apiClient.ts
│   │   ├── authService.ts
│   │   ├── traineeService.ts
│   │   ├── trainerService.ts
│   │   ├── brandService.ts
│   │   ├── adminService.ts
│   │   ├── productService.ts
│   │   └── workoutService.ts
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── currency.ts
│       └── validation.ts
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## 4. Service Layer Responsibilities (`src/services/`)

| Module | File | Responsibility | Status |
| :--- | :--- | :--- | :--- |
| API Client | `src/services/apiClient.ts` | Defines `RequestConfig`, `RestTransport`, and `restClient.executeLocal` | Ready for `fetch` transport |
| Auth | `src/services/authService.ts` | `loginUser`, `registerUser`, `loginAdmin`, `assignRole` | Local execution |
| Trainee | `src/services/traineeService.ts` | `computeSummary`, `updateProfile` | Local execution |
| Trainer | `src/services/trainerService.ts` | `createDraftProfile`, `attachCredentials`, `addAvailabilitySlot`, `computeTrainerMetrics` | Local execution |
| Brand | `src/services/brandService.ts` | `createDraftProfile`, `attachCredentials`, `computeBrandMetrics` | Local execution |
| Admin | `src/services/adminService.ts` | `updateVerificationStatus`, `computeOverview` | Local execution |
| Products | `src/services/productService.ts` | `createProduct`, `filterProducts` | Local execution |
| Workouts | `src/services/workoutService.ts` | `getPrograms`, `getProgramById`, `logWorkout` (3 static curriculum templates) | Local execution |

---

## 5. Configuration Notes
- **`next.config.ts`**: Enables `reactStrictMode: true`, disables `X-Powered-By` (`poweredByHeader: false`), and sets `images: { unoptimized: true }` for zero-server-dependency static image serving.
- **Route Group Isolation**: `/trainer/(portal)`, `/brand/(portal)`, and `/admin/(portal)` wrap only authenticated dashboard/portal routes inside `RoleGuard` + `PortalShell`, keeping `/trainer/register`, `/brand/register`, and `/admin/login` outside the sidebar layout.
