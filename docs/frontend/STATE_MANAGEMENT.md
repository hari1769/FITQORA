# FITQORA — State Management

## 1. Current State Architecture
FITQORA manages application state using a single React Context provider (`SessionProvider` in `src/context/SessionContext.tsx`) mounted at the root layout (`src/app/layout.tsx`), backed by temporary `window.sessionStorage` persistence (`fitqora_client_preview_state_v1`).

No external state library (Redux, Zustand, React Query) is installed or required for the current preview scope.

---

## 2. `FitqoraStoreState` Shape (`src/context/SessionContext.tsx`)

```ts
interface FitqoraStoreState {
  currentUser: SessionUser | null;
  registeredUsers: SessionUser[];
  trainers: TrainerProfile[];
  brands: BrandProfile[];
  products: ProductItem[];
  bookings: BookingItem[];
  orders: OrderItem[];
  verificationRequests: VerificationRequest[];
  loggedWorkouts: LoggedWorkout[];
  availabilitySlots: AvailabilitySlot[];
  bagProductIds: string[];
  notifications: NotificationSettings;
}
```

### Initial Empty State (`EMPTY_STATE`)
- All array collections start as `[]`.
- `currentUser` starts as `null`.
- `notifications` defaults to `{ workoutReminders: true, bookingUpdates: true, productAnnouncements: false, weeklyDigest: true }`.
- Hydration runs once on mount (`isHydrated: boolean`) so SSR/static pre-rendering never triggers hydration mismatches.
- Writes to `window.sessionStorage` are deferred via `window.setTimeout(..., 0)` so UI updates never block the main thread.

---

## 3. Exposed Context Actions (`useSession()`)

| Action | Delegates To | State Mutated |
| :--- | :--- | :--- |
| `login(payload)` | `authService.loginUser` | `currentUser`, appends to `registeredUsers` |
| `register(payload)` | `authService.registerUser` | `currentUser`, appends to `registeredUsers` |
| `loginAdmin(payload)` | `authService.loginAdmin` | `currentUser` (`role: "admin"`) |
| `selectRole(role)` | `authService.assignRole` | Updates `currentUser.role` & `registeredUsers` entry |
| `logout()` | Local | Sets `currentUser = null` |
| `updateProfile(updates)` | `traineeService.updateProfile` | Updates `currentUser` & `registeredUsers` |
| `updateNotifications(next)` | Local | Updates `notifications` |
| `registerTrainerProfile(input)` | `trainerService.createDraftProfile` | Upserts `trainers` & updates `currentUser` |
| `registerBrandProfile(input)` | `brandService.createDraftProfile` | Upserts `brands` & updates `currentUser` |
| `submitCredentials(role, files)` | `trainerService` / `brandService` | Attaches files, creates `VerificationRequest` |
| `addAvailabilitySlot(slot)` | `trainerService.addAvailabilitySlot` | Appends to `availabilitySlots` |
| `toggleAvailabilitySlot(id)` | Local | Flips `slot.enabled` |
| `removeAvailabilitySlot(id)` | Local | Filters `availabilitySlots` |
| `addProduct(input)` | `productService.createProduct` | Prepends to `products` |
| `updateProduct(id, updates)` | Local | Patches matching item in `products` |
| `deleteProduct(id)` | Local | Removes from `products` and `bagProductIds` |
| `addToBag(productId)` / `removeFromBag(productId)` | Local | Updates `bagProductIds` |
| `placeOrder(productId, quantity)` | Local | Creates `OrderItem` in `orders`, removes from bag |
| `logWorkoutSession(input)` | `workoutService.logWorkout` | Prepends `LoggedWorkout` to `loggedWorkouts` |
| `bookTrainerSlot({ trainer, slot })` | Local | Prepends `BookingItem` to `bookings` |
| `reviewVerification(requestId, status)` | Local | Updates `verificationRequests`, `trainers`, and `brands` |

---

## 4. Derived Selectors & Performance
- `currentTrainerProfile` and `currentBrandProfile` are memoized via `useMemo`.
- All action callbacks are stabilized with `useCallback`, and the context value object is memoized with `useMemo`.
- Dashboard metrics (`TraineeDashboardPage`, `TrainerDashboardPage`, `BrandDashboardPage`, `AdminDashboardPage`) are computed from arrays using `useMemo` or pure service helpers (`computeTrainerMetrics`, `computeBrandMetrics`, `computeOverview`).

---

## 5. Planned Migration to Backend APIs
When integrating FastAPI + PostgreSQL:
- `currentUser` and `isHydrated` stay in auth/session context (backed by HTTP-only cookies or `GET /auth/me`).
- Collections (`products`, `trainers`, `bookings`, `orders`, `verificationRequests`, `loggedWorkouts`, `availabilitySlots`) should migrate out of `sessionStorage` to per-route or per-domain fetches (e.g., Server Components or React Query / `useEffect` service hooks), leaving `SessionContext` lightweight.
