# FITQORA Frontend — Complete Technical & Backend Integration Documentation

This document describes the complete **FITQORA** frontend architecture, routes, TypeScript data models, service interfaces, role-based access rules, validation rules, INR currency conventions, and how to connect a REST API backend to replace the temporary client-side session store.

---

## 1. Technology Stack & Core Principles

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js `15.5.x` (App Router) |
| UI Library | React `19.1.x` |
| Language | TypeScript `5.8.x` (`strict: true`) |
| Styling | Tailwind CSS `4.1.x` (`@tailwindcss/postcss`) |
| Icons | `lucide-react` |
| Currency Formatting | Native `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` |
| Current Persistence | Client-side React Context + `window.sessionStorage` (`fitqora_client_preview_state_v1`) |

### Key Frontend Guarantees
- **No Database / No Pre-Built Seed Data**: All user accounts, trainer profiles, brand profiles, products, bookings, orders, and verification requests start empty (`[]` / `0` / `₹0.00`) and render explicit empty states until created during a session.
- **INR Currency Only**: All monetary fields (`hourlyRateInr`, `priceInr`, `feeInr`, `totalInr`) represent Indian Rupees (`INR`) formatted with `en-IN`. No USD/`$` currency exists anywhere in the app.
- **Strict Admin Isolation**: The `admin` role is never listed in public role selection (`/role-selection`) and is never linked from Trainee, Trainer, or Brand layouts. Admin access is isolated behind `/admin/login` and guarded by `RoleGuard`.

---

## 2. Project Structure

```text
fitqora frontend/
├── public/
│   └── images/
│       ├── fitqora-logo.png          # Primary FQ emblem asset
│       ├── fitqora-mark.svg          # Vector mark fallback
│       └── hero-fitness.jpg          # Optimized cinematic fitness hero image
├── src/
│   ├── app/                          # Next.js App Router pages & portal layouts
│   │   ├── page.tsx                  # Landing page (/)
│   │   ├── login/page.tsx            # Public User Login
│   │   ├── register/page.tsx         # Public User Registration
│   │   ├── role-selection/page.tsx   # Public Role Selection (Trainee, Trainer, Brand only)
│   │   ├── credential-upload/        # Shared onboarding credential upload
│   │   ├── verification-success/     # Onboarding submission confirmation
│   │   ├── settings/                 # Role-aware redirect to portal settings
│   │   ├── products/                 # Public storefront browsing + [id] details
│   │   ├── workouts/                 # Public workout catalog + strength details
│   │   ├── trainee/                  # Portal A: Trainee pages + RoleGuard layout
│   │   ├── trainer/                  # Portal B: Trainer onboarding + (portal) RoleGuard group
│   │   ├── brand/                    # Portal C: Brand onboarding + (portal) RoleGuard group
│   │   └── admin/                    # Portal D: Isolated Admin login + (portal) RoleGuard group
│   ├── components/
│   │   ├── common/                   # BrandLogo, HeroVisual, PreviewNotice, RoleGuard
│   │   ├── layouts/                  # PortalShell, OnboardingHeader
│   │   ├── navigation/               # portalNav.ts (PUBLIC_PORTAL_NAV & ADMIN_PORTAL_NAV)
│   │   ├── shared/                   # CredentialUploadView, ProductDetailView, SettingsPanel
│   │   └── ui/                       # Button, Card, EmptyState, InputField, StatCard, StatusBadge
│   ├── context/
│   │   └── SessionContext.tsx        # Client-side state store & service orchestration
│   ├── services/                     # REST API-ready domain service modules
│   │   ├── apiClient.ts              # RestTransport wrapper & ApiResponse<T>
│   │   ├── authService.ts
│   │   ├── traineeService.ts
│   │   ├── trainerService.ts
│   │   ├── brandService.ts
│   │   ├── adminService.ts
│   │   ├── productService.ts
│   │   └── workoutService.ts
│   ├── styles/
│   │   └── globals.css               # Design tokens & base dark-navy styling
│   ├── types/
│   │   └── index.ts                  # Shared TypeScript interfaces & unions
│   └── utils/
│       ├── currency.ts               # formatINR(), formatINRWhole()
│       └── validation.ts             # Form validation helpers
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## 3. Complete Route Inventory

### Public & Onboarding Routes
| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Fitness landing page |
| `/login` | `src/app/login/page.tsx` | User login (Trainee / Trainer / Brand) |
| `/register` | `src/app/register/page.tsx` | User registration |
| `/role-selection` | `src/app/role-selection/page.tsx` | Role selector (`trainee`, `trainer`, `brand` — never `admin`) |
| `/credential-upload` | `src/app/credential-upload/page.tsx` | Document upload step for `trainer` and `brand` onboarding |
| `/verification-success` | `src/app/verification-success/page.tsx` | Confirmation screen after credential submission |
| `/products` | `src/app/products/page.tsx` | Public product browsing |
| `/products/[id]` | `src/app/products/[id]/page.tsx` | Public product details |
| `/workouts` | `src/app/workouts/page.tsx` | Public workout catalog |
| `/workouts/strength` | `src/app/workouts/strength/page.tsx` | Public Strength Foundations overview |
| `/settings` | `src/app/settings/page.tsx` | Redirects authenticated users to `/${role}/settings` |

### Portal A — Trainee (`allowedRole="trainee"`)
Layout: `src/app/trainee/layout.tsx`
- `/trainee/dashboard` — Overview greeting, Next Workout card, Weekly Goal progress, 4 KPI stat cards, Weekly Activity chart, Coming Up bookings
- `/trainee/workouts` — Workout & Training program explorer (`Strength`, `Conditioning`, `Mobility`)
- `/trainee/workouts/strength` — Strength Foundations details, assigned trainer status, interactive session logger
- `/trainee/progress` — Completed workout log & INR wellness spend ledger
- `/trainee/trainers` — Searchable Trainer Discovery & slot booking
- `/trainee/products` — Storefront product search & category filtering (INR)
- `/trainee/products/[id]` — Product details, Add to Bag, Preview Order
- `/trainee/settings` — Profile, Goals & Preferences, Notifications, Privacy, Connected Apps

### Portal B — Trainer (`allowedRole="trainer"` inside `(portal)`)
Onboarding: `src/app/trainer/register/page.tsx` (no sidebar)
Portal Layout: `src/app/trainer/(portal)/layout.tsx`
- `/trainer/register` — Trainer onboarding form (name, email, phone, specialization, INR rate)
- `/trainer/dashboard` — Coaching KPIs (Active clients, Sessions this week, Completion rate, Monthly earnings in INR), Today's schedule, Client progress
- `/trainer/availability` — Interactive weekly calendar & day/time slot builder
- `/trainer/training` — Create & manage custom INR coaching packages
- `/trainer/bookings` — Filterable client bookings table (`all`, `upcoming`, `completed`, `cancelled`)
- `/trainer/credentials` — In-portal credential re-upload/submission
- `/trainer/settings` — Trainer profile & account settings

### Portal C — Brand / Seller (`allowedRole="brand"` inside `(portal)`)
Onboarding: `src/app/brand/register/page.tsx` (no sidebar)
Portal Layout: `src/app/brand/(portal)/layout.tsx`
- `/brand/register` — Brand onboarding form (business name, email, phone, category)
- `/brand/dashboard` — Business KPIs (Total revenue in INR, Orders, Product views, Active listings), Sales performance, Recent orders
- `/brand/products` — Product listings grid, category filter, search, Create Product form (INR pricing, SKU, stock, highlights)
- `/brand/products/[id]` — Brand product details view
- `/brand/orders` — Storefront orders table
- `/brand/customers` — Buyer transaction summary
- `/brand/credentials` — In-portal business/GST/brand document submission
- `/brand/settings` — Brand profile & seller settings

### Portal D — Admin (Strictly Isolated, `allowedRole="admin"` inside `(portal)`)
Login: `src/app/admin/login/page.tsx` (no sidebar, separate from user `/login`)
Portal Layout: `src/app/admin/(portal)/layout.tsx`
- `/admin/login` — Dedicated Admin Login screen
- `/admin/dashboard` — Platform KPIs (Total users, Active trainers, Active brands, Pending review), Verification queue, Platform health
- `/admin/verifications` — Filterable Trainer & Brand verification queue (`all`, `pending`, `in_review`, `verified`, `rejected`) with document inspection and Approve / Mark In Review / Reject actions
- `/admin/users` — Non-admin community user directory
- `/admin/products` — Platform product catalog moderation & removal
- `/admin/analytics` — Platform GMV in INR & transaction ledger
- `/admin/settings` — Administrative profile & settings

---

## 4. Role-Based Access Control (RBAC) & Security Expectations

Frontend route protection is enforced in `src/components/common/RoleGuard.tsx`:
- If `allowedRole === "admin"` and the user is unauthenticated or `user.role !== "admin"`, redirect to `/admin/login`.
- If a public portal (`trainee`, `trainer`, `brand`) is accessed while unauthenticated, redirect to `/login`.
- If `user.role === null`, redirect to `/role-selection`.
- Cross-portal access is blocked: users with `role !== allowedRole` are redirected to their own `/${user.role}/dashboard`.

### Backend Enforcement Requirements
When integrating a real backend, **never rely solely on frontend `RoleGuard`**:
1. Issue HTTP-only secure session cookies or signed JWT access/refresh tokens containing `sub` (`userId`) and `role` (`"trainee" | "trainer" | "brand" | "admin"`).
2. Reject any public registration or role-assignment request that attempts to pass `"admin"`.
3. Enforce role middleware on every `/admin/*` API route (`403 Forbidden` for non-admin tokens).
4. Scope resource mutations (`PATCH/DELETE /products/:id`, `/trainer/availability/:id`, `/bookings/:id`) to the authenticated `userId`/`brandId`/`trainerId`.

---

## 5. TypeScript Data Models (`src/types/index.ts`)

All frontend components and services share these canonical interfaces:

### Core Enums & Unions
- `PublicRole = "trainee" | "trainer" | "brand"`
- `UserRole = PublicRole | "admin"`
- `VerificationStatus = "pending" | "in_review" | "verified" | "rejected"`
- `ProductCategory = "Gear" | "Apparel" | "Nutrition" | "Recovery"`
- `Weekday = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"`

### `SessionUser`
```ts
interface SessionUser {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole | null;
  fitnessGoal?: string;
  rememberMe: boolean;
  onboardingCompleted: boolean;
  verificationStatus?: VerificationStatus;
  createdAt: string; // ISO-8601
}
```

### `TrainerProfile` & `AvailabilitySlot`
```ts
interface TrainerProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string;
  hourlyRateInr: number;
  bio: string;
  verificationStatus: VerificationStatus;
  credentials: CredentialFileItem[];
  submittedAt: string; // ISO-8601
}

interface AvailabilitySlot {
  id: string;
  day: Weekday;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  title: string;
  enabled: boolean;
}
```

### `BrandProfile` & `ProductItem`
```ts
interface BrandProfile {
  id: string;
  userId: string;
  businessName: string;
  businessEmail: string;
  phone: string;
  category: string;
  gstNumber?: string;
  verificationStatus: VerificationStatus;
  credentials: CredentialFileItem[];
  submittedAt: string; // ISO-8601
}

interface ProductItem {
  id: string;
  brandId: string;
  brandName: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceInr: number;
  stock: number;
  sku: string;
  description: string;
  highlights: string[];
  rating: number;
  reviewCount: number;
  status: "active" | "draft";
  createdAt: string; // ISO-8601
}
```

### `LoggedWorkout`, `BookingItem`, `OrderItem`, `VerificationRequest`
```ts
interface LoggedWorkout {
  id: string;
  programId: string;
  sessionTitle: string;
  durationMinutes: number;
  caloriesBurned: number;
  loggedAt: string;
}

interface BookingItem {
  id: string;
  traineeName: string;
  trainerId: string;
  trainerName: string;
  sessionTitle: string;
  day: Weekday;
  timeRange: string;
  feeInr: number;
  status: "upcoming" | "completed" | "cancelled";
  createdAt: string;
}

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  buyerName: string;
  quantity: number;
  totalInr: number;
  status: "pending" | "fulfilled" | "cancelled";
  createdAt: string;
}

interface VerificationRequest {
  id: string;
  applicantId: string;
  applicantName: string;
  email: string;
  role: "trainer" | "brand";
  detail: string;
  documentsCount: number;
  documents: CredentialFileItem[];
  status: VerificationStatus;
  submittedAt: string;
}
```

### Standard Response Envelope (`ApiResponse<T>`)
Every service method returns:
```ts
interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
```

---

## 6. Service Modules & Suggested REST API Mapping

Currently, `src/services/apiClient.ts` exposes `restClient.executeLocal(...)` (`restClient.isConfigured()` returns `false`) so zero network calls are made in frontend-only mode.

To connect your backend, add a `fetch`-based `request<T>(config: RequestConfig)` method to `restClient` reading `process.env.NEXT_PUBLIC_API_BASE_URL`, and swap each service method below to call your backend API.

> **Note**: The HTTP endpoints listed in the tables below are **recommended REST contract mappings** aligned with the existing TypeScript inputs and outputs in `src/services/*.ts`.

### A. Authentication (`src/services/authService.ts`)
| Frontend Method | Input Payload | Return Type | Recommended Backend Endpoint |
| :--- | :--- | :--- | :--- |
| `loginUser(payload)` | `{ identifier, password, rememberMe }` | `ApiResponse<SessionUser>` | `POST /api/v1/auth/login` |
| `registerUser(payload)` | `{ fullName, email, password }` | `ApiResponse<SessionUser>` | `POST /api/v1/auth/register` |
| `loginAdmin(payload)` | `{ username, password, rememberMe }` | `ApiResponse<SessionUser>` | `POST /api/v1/admin/auth/login` |
| `assignRole(user, role)` | `role: "trainee" \| "trainer" \| "brand"` | `ApiResponse<SessionUser>` | `PATCH /api/v1/auth/role` |
| *(SessionContext)* `logout()` | — | `void` | `POST /api/v1/auth/logout` |

### B. Trainee (`src/services/traineeService.ts`) & Workouts (`src/services/workoutService.ts`)
| Frontend Method | Input / Parameters | Return Type | Recommended Backend Endpoint |
| :--- | :--- | :--- | :--- |
| `traineeService.computeSummary` | `workouts, bookings` | `ApiResponse<TraineeStatsSummary>` | `GET /api/v1/trainee/summary` |
| `traineeService.updateProfile` | `{ firstName, lastName, email, phone, fitnessGoal }` | `ApiResponse<SessionUser>` | `PATCH /api/v1/users/me` |
| `workoutService.getPrograms` | — | `WorkoutProgram[]` | `GET /api/v1/workouts/programs` |
| `workoutService.logWorkout` | `{ programId, sessionTitle, durationMinutes, caloriesBurned }` | `ApiResponse<LoggedWorkout>` | `POST /api/v1/trainee/workouts/logs` |
| *(SessionContext)* `bookTrainerSlot` | `{ trainer, slot }` | `{ ok: boolean; error?: string }` | `POST /api/v1/bookings` |

### C. Trainer (`src/services/trainerService.ts`)
| Frontend Method | Input Payload | Return Type | Recommended Backend Endpoint |
| :--- | :--- | :--- | :--- |
| `createDraftProfile(input)` | `{ userId, fullName, email, phone, specialization, hourlyRateInr? }` | `ApiResponse<TrainerProfile>` | `POST /api/v1/trainers/profile` |
| `attachCredentials(profile, files)` | `CredentialFileItem[]` | `ApiResponse<TrainerProfile>` | `POST /api/v1/trainers/credentials` (multipart / S3 keys) |
| `addAvailabilitySlot(slots, newSlot)` | `{ day, startTime, endTime, title, enabled }` | `ApiResponse<AvailabilitySlot[]>` | `POST /api/v1/trainers/availability` |
| *(SessionContext)* `toggleAvailabilitySlot(id)` | `id` | `void` | `PATCH /api/v1/trainers/availability/:id` |
| *(SessionContext)* `removeAvailabilitySlot(id)` | `id` | `void` | `DELETE /api/v1/trainers/availability/:id` |
| `computeTrainerMetrics(bookings)` | `BookingItem[]` | `{ activeClients, sessionsThisWeek, completionRate, monthlyEarningsInr }` | `GET /api/v1/trainers/metrics` |

### D. Brand & Products (`src/services/brandService.ts`, `src/services/productService.ts`)
| Frontend Method | Input Payload | Return Type | Recommended Backend Endpoint |
| :--- | :--- | :--- | :--- |
| `brandService.createDraftProfile` | `{ userId, businessName, businessEmail, phone, category }` | `ApiResponse<BrandProfile>` | `POST /api/v1/brands/profile` |
| `brandService.attachCredentials` | `CredentialFileItem[]` | `ApiResponse<BrandProfile>` | `POST /api/v1/brands/credentials` |
| `brandService.computeBrandMetrics` | `products, orders` | `{ totalRevenueInr, ordersCount, productViews, activeListings }` | `GET /api/v1/brands/metrics` |
| `productService.createProduct` | `{ brandId, brandName, name, subtitle, category, priceInr, stock, sku, description, highlights }` | `ApiResponse<ProductItem>` | `POST /api/v1/products` |
| *(SessionContext)* `updateProduct` | `id, Partial<ProductItem>` | `void` | `PATCH /api/v1/products/:id` |
| *(SessionContext)* `deleteProduct` | `id` | `void` | `DELETE /api/v1/products/:id` |
| *(SessionContext)* `placeOrder` | `productId, quantity` | `void` | `POST /api/v1/orders` |

### E. Admin (`src/services/adminService.ts`)
| Frontend Method | Input Payload | Return Type | Recommended Backend Endpoint |
| :--- | :--- | :--- | :--- |
| `computeOverview(...)` | `{ users, trainers, brands, requests, products, workoutsLogged }` | `AdminOverviewMetrics` | `GET /api/v1/admin/overview` |
| `updateVerificationStatus(...)` | `requestId, status: VerificationStatus` | `ApiResponse<VerificationRequest[]>` | `PATCH /api/v1/admin/verifications/:id` |
| *(Admin pages)* Users / Products / Analytics | — | Lists & aggregates | `GET /api/v1/admin/users`, `GET /api/v1/admin/products`, `GET /api/v1/admin/analytics` |

---

## 7. Form Validation & Currency Conventions

### Client-Side Validation (`src/utils/validation.ts`)
Replicate these rules server-side (422 / 400 validation errors):
- `validateRequired(value, label)`: non-empty after `.trim()`.
- `validateEmail(email)`: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
- `validatePassword(password)`: minimum `6` characters.
- `validatePhone(phone)`: digits-only length between `10` and `15`.
- `validatePositiveNumber(value, label)`: finite number strictly `> 0`.

### Currency (`src/utils/currency.ts`)
- Store numeric INR amounts (rupees or paise if converting at payment gateway; frontend currently expects rupee numbers, e.g. `1499` -> `₹1,499.00`).
- Use `formatINR(amount)` (`minimumFractionDigits: 2`) or `formatINRWhole(amount)` (`minimumFractionDigits: 0`).

---

## 8. Credential Upload & Verification State Machine

1. Trainer (`/trainer/register`) or Brand (`/brand/register`) submits onboarding details (`verificationStatus: "pending"`).
2. User uploads `.pdf`, `.png`, `.jpg`, or `.jpeg` files in `CredentialUploadView` (`src/components/shared/CredentialUploadView.tsx`).
   - Currently metadata (`id`, `name`, `sizeBytes`, `type`, `uploadedAt`) is stored in `CredentialFileItem`.
   - For backend integration, replace with `FormData` upload (`multipart/form-data`) or pre-signed S3/GCS URLs, returning persistent `fileUrl` / `storageKey` fields on `CredentialFileItem`.
3. Submitting routes the user to `/verification-success` and adds a `VerificationRequest` (`status: "pending"`).
4. In `/admin/verifications`, an Admin inspects the attached document list and transitions status:
   - `"pending"` → `"in_review"` → `"verified"` or `"rejected"`.
   - Updating the `VerificationRequest` also updates the matching `TrainerProfile.verificationStatus` or `BrandProfile.verificationStatus`.

---

## 9. Visual Design Tokens (`src/styles/globals.css`)

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#080B16` | Main app background |
| `--bg-sidebar` | `#101522` | Sidebar & auth form panel |
| `--bg-surface` | `#29232A` | Cards & panels |
| `--bg-input` | `#392F30` | Form inputs & dark controls |
| `--accent-orange` | `#FF8A00` | Primary CTAs, active indicators, progress bars |
| `--accent-orange-hover` | `#FF9D16` | Hover orange & secondary highlights |
| `--text-primary` | `#FFF5E8` | Headings & primary copy |
| `--text-secondary` | `#B8B0A8` | Subtitles, labels, secondary copy |

---

## 10. Local Run, Build & Verification Commands

Run in **Command Prompt (`cmd`)** or **PowerShell** (`npm.cmd` in PowerShell):

```powershell
# Development server (hot reload)
npm.cmd run dev

# Type checking, linting, and production build
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build

# Production server (fastest navigation)
npm.cmd run start
```
