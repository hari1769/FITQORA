# FITQORA — Accessibility (a11y)

## 1. Implemented Accessibility Controls
- **Semantic Landmarks**: All pages use `<header>`, `<main>`, `<aside>`, `<nav>`, and `<footer>` where applicable.
- **Form Labeling**: `InputField` automatically generates deterministic `id` / `htmlFor` associations (`label.toLowerCase().replace(/[^a-z0-9]+/g, "-")`), ensuring screen readers announce field labels and validation errors cleanly.
- **Explicit `aria-label` Attributes**:
  - Password visibility toggle buttons in `InputField`: `aria-label="Show password"` / `"Hide password"`.
  - Mobile drawer open/close buttons in `PortalShell`: `aria-label="Open navigation"` / `"Close navigation"`.
  - Search input in `PortalShell`: `aria-label="Search portal"`.
  - Notifications bell in `PortalShell`: `aria-label="Notifications"`.
  - File removal buttons in `CredentialUploadView`: `aria-label="Remove ${file.name}"`.
  - Slot/product deletion buttons: `aria-label="Remove slot"`, `aria-label="Delete ${product.name}"`.
- **Keyboard Operability**:
  - Drag-and-drop zone in `CredentialUploadView` sets `role="button"`, `tabIndex={0}`, and handles `Enter` and `Space` key presses to trigger the file picker.
  - All interactive cards and filter pills use native `<button type="button">` or `<Link>` elements.
- **Contrast**: High-contrast `#FFF5E8` primary text on `#080B16` / `#101522` / `#29232A` dark surfaces, and dark `#080B16` bold text on `#FF8A00` orange buttons (high luminance contrast).

---

## 2. Known Accessibility Gaps (Recommended for Follow-Up)
1. **Mobile Drawer Focus Trap & Escape Key**: `PortalShell.tsx` closes the mobile drawer on backdrop click and close button click, but does not yet trap `Tab` focus inside the drawer or close on `Escape`.
2. **`aria-live` Announcements**: Inline status/error alerts (`settings`, `strength`, `trainers`, `login`) are visual banners; adding `role="status"` / `aria-live="polite"` and `role="alert"` will improve screen-reader announcements.
3. **Charts Accessibility**: The weekly bar chart in `trainee/dashboard/page.tsx` uses `title` tooltips on `<div>` bars; adding `role="img"` and `aria-label` summary text is recommended before release.
