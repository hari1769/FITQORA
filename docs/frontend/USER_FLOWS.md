# FITQORA — User Flows

## 1. Public Onboarding & Role Routing Flow

```mermaid
flowchart TD
    L["/ (Landing)"] -->|"Get Started"| R["/register"]
    L -->|"I already have an account"| LI["/login"]
    R -->|"Valid registration"| RS["/role-selection"]
    LI -->|"Valid login"| RS
    RS -->|"Trainee / User"| TD["/trainee/dashboard"]
    RS -->|"Trainer"| TR["/trainer/register"]
    RS -->|"Brand / Seller"| BR["/brand/register"]
    TR -->|"Save draft"| CU["/credential-upload"]
    BR -->|"Save draft"| CU
    CU -->|"Attach >= 1 doc & submit"| VS["/verification-success"]
    VS -->|"Trainer"| TRD["/trainer/dashboard"]
    VS -->|"Brand"| BRD["/brand/dashboard"]
```

---

## 2. Trainee Workout & Booking Flow

```mermaid
flowchart LR
    D["/trainee/dashboard"] -->|"Start workout"| WS["/trainee/workouts/strength"]
    WS -->|"Log session"| S["SessionContext.logWorkoutSession()"]
    S -->|"Updates KPIs & bar chart"| D
    D -->|"Explore trainers"| T["/trainee/trainers"]
    T -->|"Select enabled slot & Book"| B["SessionContext.bookTrainerSlot()"]
    B -->|"Updates Coming up & Progress"| D
```

---

## 3. Brand Listing → Trainee Discovery → Order Flow

1. Brand registers at `/brand/register` → uploads documents at `/credential-upload` → enters `/brand/dashboard`.
2. Brand opens `/brand/products`, clicks **Add product**, enters INR (`₹`) price, SKU, stock, and submits.
3. Product appears immediately in `/brand/products`, `/trainee/products`, `/products`, and `/admin/products`.
4. Trainee opens `/trainee/products/[id]`, clicks **Add to bag** or **Request preview order** (`placeOrder()`).
5. Order appears in `/brand/orders`, `/brand/dashboard`, `/trainee/progress`, and `/admin/analytics`.

---

## 4. Isolated Admin Verification Flow

```mermaid
flowchart TD
    AL["/admin/login"] -->|"Secure login"| AD["/admin/dashboard"]
    AD -->|"Review applications"| AV["/admin/verifications"]
    AV -->|"Expand applicant row"| DOC["Inspect uploaded CredentialFileItem[]"]
    DOC -->|"Approve"| VER["status = 'verified' (updates TrainerProfile / BrandProfile)"]
    DOC -->|"Mark in review"| REV["status = 'in_review'"]
    DOC -->|"Reject"| REJ["status = 'rejected'"]
```

### Privacy & Guard Transitions
- Any non-admin visiting `/admin/dashboard` (or any `/admin/(portal)/*` route) is immediately redirected by `RoleGuard` to `/admin/login`.
- Any unauthenticated user visiting `/trainee/*`, `/trainer/(portal)/*`, or `/brand/(portal)/*` is redirected to `/login`.
