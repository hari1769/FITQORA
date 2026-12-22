# FITQORA — Responsive Design

## 1. Breakpoint Strategy (Tailwind CSS v4)
FITQORA targets mobile (`320px+`), tablet (`640px` `sm:` / `768px` `md:`), laptop (`1024px` `lg:`), and desktop (`1280px` `xl:`) viewports.

| Layout Pattern | Mobile (`< lg`) | Desktop (`lg+`) |
| :--- | :--- | :--- |
| **Landing (`/`)** | Full-bleed background (`object-[80%_25%]`) with strong left-to-right `#080B16` scrim; stacked CTA buttons (`flex-wrap`) | `54px` display headline, generous horizontal padding (`lg` / `max-w-7xl`), unobstructed right-side athlete visual |
| **Auth Split (`/login`, `/register`, `/admin/login`)** | Single-column `#101522` form panel (`lg:hidden` top logo, left artwork hidden to prioritize form speed) | Flex row split: `43%` left hero image (`HeroVisual` with `BrandLogo`) / `57%` right form panel |
| **Portal Workspace (`PortalShell.tsx`)** | Sticky top bar with hamburger `Menu` button opening a `w-64` slide-over drawer (`z-50`) | Fixed `w-60` sticky left sidebar (`h-screen`), fluid main workspace (`max-w-6xl`) |
| **KPI Stat Grids** | `grid-cols-2 gap-4` | `lg:grid-cols-4` |
| **Dashboard Bento Rows** | Single-column stack (`grid-cols-1`) | `lg:grid-cols-12` (`8/4` top row, `7/5` or `8/4` bottom row) |
| **Catalog & Program Grids** | `grid-cols-1` | `md:grid-cols-3` (`trainee/workouts`, `brand/products`, `trainee/products`, `role-selection`) or `md:grid-cols-2` (`trainee/trainers`) |
| **Data Tables** | Horizontal scroll wrapper (`overflow-x-auto`) on `Card` (`admin/verifications`, `admin/users`, `admin/products`, `trainer/bookings`, `brand/orders`) | Full-width table without clipping |

---

## 2. Image & Asset Optimization
- `/images/hero-fitness.jpg` is a `1344×756` progressive JPEG compressed to `71,522` bytes (`~70 KB`).
- `HeroVisual` and `LandingPage` pass explicit `sizes` attributes (`43vw` / `45vw` / `100vw`) and `priority` for above-the-fold LCP readiness.
- `BrandLogo` uses `sizes="40px"` and `priority` so the emblem never shifts layout (`CLS = 0`).
