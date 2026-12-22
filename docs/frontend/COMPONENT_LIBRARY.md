# FITQORA — Component Library

All reusable UI, layout, navigation, and domain-shared components live under `src/components/`.

---

## 1. UI Primitives (`src/components/ui/`)

### `Button` — `src/components/ui/Button.tsx`
Interactive button supporting variants, sizes, and loading spinner state.
- **Props** (extends `React.ButtonHTMLAttributes<HTMLButtonElement>`):
  - `variant?: "primary" | "secondary" | "ghost" | "danger" | "light"` (default `"primary"`)
  - `size?: "sm" | "md" | "lg"` (default `"md"`)
  - `loading?: boolean` (disables button and renders `Loader2` spinner)
  - `fullWidth?: boolean`
- **Usage**: Primary form submits (`LOGIN`, `Create account`), modal triggers, destructive actions (`Reject`, `Remove`).

### `Card` — `src/components/ui/Card.tsx`
Standard surface wrapper (`rounded-2xl border border-[#FFF5E8]/10 bg-[#29232A] p-5 sm:p-6`).
- **Props**: `{ children: React.ReactNode; className?: string }`

### `InputField` — `src/components/ui/InputField.tsx`
Accessible labeled input with automatic `htmlFor`/`id` binding, inline validation error display, helper hint, and built-in password visibility toggle (`Eye` / `EyeOff`).
- **Props** (extends `React.InputHTMLAttributes<HTMLInputElement>`):
  - `label: string`
  - `error?: string | null`
  - `hint?: string`

### `StatCard` — `src/components/ui/StatCard.tsx`
KPI summary card used across Trainee, Trainer, Brand, and Admin dashboards.
- **Props**: `{ label: string; value: string | number; hint: string }`

### `EmptyState` — `src/components/ui/EmptyState.tsx`
Dashed container displayed whenever lists, queues, schedules, or charts have zero records.
- **Props**: `{ icon: LucideIcon; title: string; description?: string; action?: React.ReactNode; compact?: boolean }`

### `StatusBadge` — `src/components/ui/StatusBadge.tsx`
Color-coded pill rendering `VerificationStatus` (`"pending" | "in_review" | "verified" | "rejected"`).
- **Props**: `{ status: VerificationStatus }`

---

## 2. Common Components (`src/components/common/`)

### `BrandLogo` — `src/components/common/BrandLogo.tsx`
Displays the FITQORA emblem (`/images/fitqora-logo.png`), wordmark, and optional tagline.
- **Props**: `{ href?: string; subtitle?: string; compact?: boolean }`

### `HeroVisual` — `src/components/common/HeroVisual.tsx`
Renders `/images/hero-fitness.jpg` with directional navy gradient overlays and optional bottom-left motivational copy.
- **Props**: `{ eyebrow?: string; headline?: string; subcopy?: string; variant?: "auth" | "banner" }`

### `RoleGuard` — `src/components/common/RoleGuard.tsx`
Client-side route guard enforcing role isolation across portals.
- **Props**: `{ allowedRole: UserRole; children: React.ReactNode }`
- **Behavior**:
  - `allowedRole === "admin"` → redirects to `/admin/login` unless `currentUser?.role === "admin"`.
  - Other portals → redirects to `/login` if unauthenticated, `/role-selection` if `role === null`, or `/${currentUser.role}/dashboard` on role mismatch.

### `PreviewNotice` — `src/components/common/PreviewNotice.tsx`
Informational banner clarifying that client-side state is temporary without a connected backend.
- **Props**: `{ message: string }`

---

## 3. Layouts & Navigation (`src/components/layouts/`, `src/components/navigation/`)

### `PortalShell` — `src/components/layouts/PortalShell.tsx`
Main authenticated workspace shell with fixed desktop sidebar (`lg:flex w-60`), mobile slide-over drawer, sticky top search bar, optional shopping bag badge, notifications popover, user avatar pill, and `Logout` action.
- **Props**:
  - `sectionLabel: string`
  - `roleTitle: string`
  - `navItems: PortalNavItem[]`
  - `homeHref: string`
  - `showBag?: boolean`
  - `onSearchChange?: (query: string) => void`
  - `searchPlaceholder?: string`
  - `children: React.ReactNode`

### `OnboardingHeader` — `src/components/layouts/OnboardingHeader.tsx`
Top bar used on `/role-selection`, `/trainer/register`, `/brand/register`, `/credential-upload`, `/verification-success`, and public `/products` / `/workouts`.
- **Props**: `{ promptText?: string; actionLabel?: string; actionHref?: string }`

### `portalNav.ts` — `src/components/navigation/portalNav.ts`
Defines `PUBLIC_PORTAL_NAV` (keyed by `"trainee" | "trainer" | "brand"`) and separate `ADMIN_PORTAL_NAV` so admin routes are never exposed to non-admin portals.

---

## 4. Shared Feature Views (`src/components/shared/`)

### `CredentialUploadView` — `src/components/shared/CredentialUploadView.tsx`
Drag-and-drop / file-picker interface accepting `.pdf`, `.png`, `.jpg`, `.jpeg` metadata, file removal, and verification submission.
- **Props**: `{ role: "trainer" | "brand"; inPortal?: boolean }`

### `ProductDetailView` — `src/components/shared/ProductDetailView.tsx`
Product detail page displaying category, brand, INR price (`formatINR`), description, stock, SKU, highlights, and role-appropriate actions (`Add to bag` / `Request preview order` for Trainee; `Manage in listings` for Brand).
- **Props**: `{ productId: string; backHref: string; mode: "trainee" | "brand" }`

### `SettingsPanel` — `src/components/shared/SettingsPanel.tsx`
Multi-tab settings workspace (`Profile details`, `Goals & Preferences`, `Notifications`, `Privacy`, `Connected apps`) wired to `SessionContext`.
- **Props**: `{ roleContextLabel: string }`
