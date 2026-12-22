# FITQORA — Page & Route Structure

All **41 App Router routes** currently built in `src/app/`, including purpose, user flow, components, fields, validation, states, and responsive behavior.

---

## 1. Public & Authentication Screens

### `/` — Fitness Landing (`src/app/page.tsx`)
- **Purpose**: Introduce FITQORA and route visitors to registration or login.
- **Components**: `BrandLogo`, Next.js `Image` (`/images/hero-fitness.jpg`), CTA `Link`s (`Get Started` → `/register`, `I already have an account` → `/login`).
- **Inputs / Validation**: None.
- **States**: Static render (no loading/empty/error states).
- **Responsive**: Full-bleed background image (`object-[80%_25%]`) with left gradient scrim so text stays legible from `320px` mobile to desktop.

### `/login` — User Login (`src/app/login/page.tsx`)
- **Purpose**: Authenticate trainees, trainers, or brands into a session.
- **Flow**: Submit valid credentials → `SessionContext.login()` → `/role-selection`.
- **Components**: `BrandLogo`, `HeroVisual` (`variant="auth"`), `InputField`, `Button`.
- **Inputs & Validation**:
  - `identifier` (`Email or phone`): `validateRequired`
  - `password`: `validatePassword` (min 6 chars)
  - `rememberMe`: boolean checkbox
- **States**: `loading` spinner on `LOGIN` button; inline field errors; `statusMessage` banner for Forgot Password / disabled Google OAuth notice.
- **Responsive**: Single column on `< lg` (hides left artwork, renders logo above form); `43%` / `57%` split screen on `lg+`.

### `/register` — Create Account (`src/app/register/page.tsx`)
- **Purpose**: Register a new community member.
- **Flow**: Valid submit → `SessionContext.register()` → `/role-selection`.
- **Inputs & Validation**:
  - `fullName`: `validateRequired`
  - `email`: `validateEmail`
  - `password`: `validatePassword` (min 6 chars)
  - `confirmPassword`: must equal `password`
  - `acceptedTerms`: checkbox must be `true`
- **States**: Field-level errors, `serverError` box, `loading` submit button.
- **Responsive**: Matches `/login` `43%` / `57%` split layout on `lg+`.

### `/role-selection` — Select Your Role (`src/app/role-selection/page.tsx`)
- **Purpose**: Assign `"trainee"`, `"trainer"`, or `"brand"` to the authenticated user (strictly excludes `"admin"`).
- **Flow**: Requires `currentUser` (redirects to `/login` otherwise) → choose role card → `selectRole()` → `/trainee/dashboard`, `/trainer/register`, or `/brand/register`.
- **Components**: `OnboardingHeader`, 3 selectable role cards, `Button`.
- **Responsive**: `grid-cols-1 md:grid-cols-3`.

### `/credential-upload` & `/verification-success`
- `/credential-upload` (`src/app/credential-upload/page.tsx`): Redirects if not `trainer` or `brand`; renders `CredentialUploadView`. Requires ≥ 1 file; on submit navigates to `/verification-success`.
- `/verification-success` (`src/app/verification-success/page.tsx`): Role-aware confirmation routing to `/trainer/dashboard` + `/trainer/availability` or `/brand/dashboard` + `/brand/products`.

### Public Catalog Routes (`/products`, `/products/[id]`, `/workouts`, `/workouts/strength`, `/settings`)
- `/products` & `/products/[id]`: Public browse & detail views for session-listed products in INR (`₹`).
- `/workouts` & `/workouts/strength`: Public preview of `WORKOUT_PROGRAMS` (`01 Strength Foundations`, `02 Full Body Burn`, `03 Mobility Reset`).
- `/settings`: Redirects signed-in users to `/${currentUser.role}/settings` or `/login`.

---

## 2. Trainee Portal (`/trainee/*`, guarded by `RoleGuard allowedRole="trainee"`)

| Route | Purpose | Key Components & Data | Empty / Interactive States |
| :--- | :--- | :--- | :--- |
| `/trainee/dashboard` | Daily overview & metrics | `HeroVisual`, `StatCard` x4, activity bar chart, `bookings` list | `0` metrics; `"No workouts logged yet."`; `"No bookings found."` |
| `/trainee/workouts` | Browse & filter workout programs | Category filter (`All`, `Strength`, `Conditioning`, `Mobility`), 3 cards | 3-column grid (`md:grid-cols-3`) |
| `/trainee/workouts/strength` | 8-week Strength Foundations plan | Overview stats, assigned trainer card, 4-day session logger | `"No trainers available."` until session trainer registered; `Log session` updates dashboard |
| `/trainee/progress` | Logged sessions & INR spend | `StatCard` x4, workout history, transactions (`formatINR`) | `"No workouts logged yet."`, `"No transactions available."` |
| `/trainee/trainers` | Discover & book trainers | Search bar, trainer cards with `StatusBadge`, slot `Book` CTA | `"No trainers available."` initially |
| `/trainee/products` | Browse storefront gear | Category tabs, search input, INR product cards | `"No products listed yet."` initially |
| `/trainee/products/[id]` | Product detail & bag/order | `ProductDetailView` (`mode="trainee"`) | `"Product not found"` fallback if unknown ID |
| `/trainee/settings` | Profile & preferences | `SettingsPanel` (`roleContextLabel="Trainee"`) | Inline validation + `"Changes saved..."` confirmation |

---

## 3. Trainer Portal (`/trainer/*`)

- **`/trainer/register`** (Public onboarding shell): Form fields `Full name` (`validateRequired`), `Business email` (`validateEmail`), `Phone number` (`validatePhone`), `Specialization` (`validateRequired`), optional `Session rate in INR (₹)`. Routes to `/credential-upload`.
- **Protected Portal (`/trainer/(portal)/*`, `allowedRole="trainer"`)**:
  - `/trainer/dashboard`: 4 `StatCard`s (Active clients, Sessions this week, Completion rate, Monthly earnings in INR), `Today's schedule`, `Client progress`. Empty states: `"No bookings found."`, `"No clients assigned yet."`.
  - `/trainer/availability`: Weekly calendar (`Monday`–`Sunday`) + Add Slot form (`day`, `startTime`, `endTime`, `title`), toggle enable/disable, remove slot.
  - `/trainer/training`: Local coaching package creator (title, duration weeks, INR price) + list (`"No training programs created yet."`).
  - `/trainer/bookings`: Status filter (`all`, `upcoming`, `completed`, `cancelled`) + table (`"No bookings found."`).
  - `/trainer/credentials`: `CredentialUploadView` (`role="trainer"`, `inPortal`).
  - `/trainer/settings`: `SettingsPanel` (`roleContextLabel="Trainer"`).

---

## 4. Brand / Seller Portal (`/brand/*`)

- **`/brand/register`** (Public onboarding shell): Form fields `Business / Brand name` (`validateRequired`), `Business email` (`validateEmail`), `Phone number` (`validatePhone`), `Business category` (`validateRequired`). Routes to `/credential-upload`.
- **Protected Portal (`/brand/(portal)/*`, `allowedRole="brand"`)**:
  - `/brand/dashboard`: 4 `StatCard`s (Total revenue in INR, Orders, Product views, Active listings), `Sales performance`, `Recent orders`. Empty states: `"No transactions available."`, `"No orders received yet."`.
  - `/brand/products`: Category tabs, search, collapsible `New product listing` form (`name` required, `priceInr` > 0, `sku` required, `category`, `stock`, `subtitle`, `description`, `highlights`), 3-column grid with delete button (`"No products listed yet."`).
  - `/brand/products/[id]`: `ProductDetailView` (`mode="brand"`).
  - `/brand/orders`: Orders table (`"No orders received yet."`).
  - `/brand/customers`: Buyer list (`"No transactions available."`).
  - `/brand/credentials`: `CredentialUploadView` (`role="brand"`, `inPortal`).
  - `/brand/settings`: `SettingsPanel` (`roleContextLabel="Brand / Seller"`).

---

## 5. Isolated Admin Portal (`/admin/*`)

- **`/admin/login`** (Split `43%`/`57%` layout, no links from public portals): `username` (`validateRequired`), `password` (`validatePassword`), `rememberMe`. Submits via `loginAdmin()` → `/admin/dashboard`.
- **Protected Portal (`/admin/(portal)/*`, `allowedRole="admin"`)**:
  - `/admin/dashboard`: 4 `StatCard`s (Total users, Active trainers, Active brands, Pending review), `Verification queue`, `Platform health`. Empty state: `"No verification requests."`.
  - `/admin/verifications`: Status tabs (`All applications`, `Pending`, `In review`, `Verified`, `Rejected`), search input, expandable row showing applicant email & document chips, and `Mark in review` / `Reject` / `Approve` buttons.
  - `/admin/users`: Non-admin session users table (`"No users registered yet."`).
  - `/admin/products`: Catalog moderation table with `Remove` action (`"No products listed yet."`).
  - `/admin/analytics`: GMV in INR, bookings, workouts, verification counts, transaction ledger (`"No transactions available."`).
  - `/admin/settings`: `SettingsPanel` (`roleContextLabel="Administrator"`).
