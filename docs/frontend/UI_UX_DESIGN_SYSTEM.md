# FITQORA — UI/UX Design System

> **Status Note**: This document reflects the **implemented design system** currently defined in `src/styles/globals.css` and active across all 41 routes, matching the connected Figma reference screenshots. A future team re-theme (such as switching the primary accent to Neon Purple) can be controlled centrally from `src/styles/globals.css` and `src/components/ui/*` once approved.

---

## 1. Color Tokens (`src/styles/globals.css`)

| CSS Variable | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#080B16` | Primary page canvas background |
| `--bg-sidebar` | `#101522` | Fixed left sidebar, onboarding header, auth right form panel |
| `--bg-surface` | `#29232A` | Cards, panels, secondary buttons, dropdown popovers |
| `--bg-surface-elevated` | `#312932` | Elevated card hover surface |
| `--bg-input` | `#392F30` | Text inputs, search inputs, progress bar tracks |
| `--border-warm` | `rgba(255, 245, 232, 0.09)` (`#3B3238` / `#FFF5E8/10`) | Default card & divider borders |
| `--border-warm-strong` | `rgba(255, 138, 0, 0.35)` | Active sidebar items & highlighted cards |
| `--accent-orange` | `#FF8A00` | Primary buttons, active icons, progress fills, eyebrow labels |
| `--accent-orange-hover` | `#FF9D16` | Button hover states, secondary amber text highlights |
| `--accent-amber-soft` | `rgba(255, 138, 0, 0.14)` | Icon container & active nav pill backgrounds |
| `--text-primary` | `#FFF5E8` | Headings, stat values, primary labels |
| `--text-secondary` | `#B8B0A8` | Subtitles, helper copy, inactive nav labels |
| `--text-muted` | `#8A827B` | Tertiary captions & timestamps |

### Semantic Status Colors (`src/components/ui/StatusBadge.tsx`)
- **Pending**: `border-[#FF8A00]/40 bg-[#FF8A00]/15 text-[#FF9D16]`
- **In review**: `border-amber-500/40 bg-amber-500/15 text-amber-300`
- **Verified**: `border-emerald-500/40 bg-emerald-500/15 text-emerald-300`
- **Rejected**: `border-rose-500/40 bg-rose-500/15 text-rose-300`

---

## 2. Typography

- **Font Stack** (`src/styles/globals.css`):
  `"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif`
  *(System/local geometric stack used so production builds succeed without external font network calls.)*
- **Scale & Hierarchy**:
  - **Hero Display (`<h1>` on `/`)**: `text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.06] tracking-tight`
  - **Page Title (`<h1>` in portals/auth)**: `text-2xl sm:text-3xl font-bold tracking-tight text-[#FFF5E8]`
  - **Section Heading (`<h2>`)**: `text-base` to `text-lg font-bold text-[#FFF5E8]`
  - **Eyebrow Tag**: `text-[10px]` / `text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]`
  - **KPI Metric Value**: `text-2xl font-bold tracking-tight text-[#FFF5E8]`
  - **Body / Helper Copy**: `text-xs` (`12px`) to `text-sm` (`14px`) in `#B8B0A8`

---

## 3. Spacing, Radius & Elevation

- **Container Width**: `max-w-6xl` inside portal main content (`px-4 py-6 sm:px-6 lg:px-8`); `max-w-7xl` on Landing.
- **Border Radius**:
  - Cards & Hero Containers: `rounded-2xl` (`16px`)
  - Stat Cards & Empty States: `rounded-xl` (`12px`)
  - Inputs & Standard Buttons: `rounded-lg` (`8px`), Large CTAs: `rounded-xl` (`12px`)
  - Avatars, Status Pills, Badges: `rounded-full`
- **Shadows**:
  - Primary CTA glow: `shadow-[0_8px_22px_rgba(255,138,0,0.24)]`
  - Logo emblem tile glow: `shadow-[0_4px_16px_rgba(255,138,0,0.2)]`

---

## 4. Brand Identity & Imagery

- **Logo (`BrandLogo.tsx`)**:
  - **Full Variant** (Landing, Login, Register, Admin Login, OnboardingHeader): `40×40` rounded emblem (`/images/fitqora-logo.png`) + bold white `FITQORA` wordmark + uppercase `"TRANSFORM YOUR FITNESS"` tagline.
  - **Compact Variant** (`PortalShell` fixed sidebar): `32×32` rounded emblem + `FITQORA` wordmark (`compact={true}`).
- **Hero Artwork (`/images/hero-fitness.jpg`)**:
  - `1344×756` progressive JPEG (`~70 KB`) displaying the athlete curling a hex dumbbell with a filled orange-amber orb and navy studio negative space.
  - Positioned cleanly per context in `HeroVisual.tsx` (`object-[76%_28%]` for split auth panels, `object-[78%_26%]` for dashboard workout banner, `object-[80%_25%]` on full-screen landing).

---

## 5. Interactive States
- **Loading**: `Button` renders an inline spinning `Loader2` icon and disables interaction; `loading.tsx` and `RoleGuard.tsx` provide skeleton/spinner states.
- **Empty States**: `EmptyState` renders a dashed `#FFF5E8/15` container on `#101522/70` with a centered `#FF8A00` icon badge and optional CTA.
- **Hover Transitions**: `transition-colors duration-150` on buttons, nav links, and cards without heavy GPU blur filters on sticky headers.
