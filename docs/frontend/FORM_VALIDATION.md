# FITQORA — Form Validation

## 1. Centralized Validation Utilities (`src/utils/validation.ts`)

| Helper | Rule | Error Message Returned |
| :--- | :--- | :--- |
| `validateRequired(value, label)` | `!value.trim()` | `"${label} is required."` |
| `validateEmail(email)` | Non-empty & matches `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` | `"Email address is required."` / `"Enter a valid email address."` |
| `validatePassword(password)` | Non-empty & `password.length >= 6` | `"Password is required."` / `"Password must be at least 6 characters."` |
| `validatePhone(phone)` | Non-empty & digits-only length `10..15` | `"Phone number is required."` / `"Enter a valid 10-15 digit phone number."` |
| `validatePositiveNumber(value, label)` | `Number.isFinite(num) && num > 0` | `"${label} must be greater than 0."` |

All forms use `noValidate` on `<form>` so custom dark-themed inline errors render uniformly below `InputField` instead of inconsistent browser native tooltips.

---

## 2. Screen-by-Screen Field & Validation Matrix

### `/login` (`src/app/login/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `identifier` | text | `validateRequired(identifier, "Email or phone")` |
| `password` | password | `validatePassword(password)` |
| `rememberMe` | checkbox | Optional boolean |

### `/register` (`src/app/register/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `fullName` | text | `validateRequired(fullName, "Full name")` |
| `email` | email | `validateEmail(email)` |
| `password` | password | `validatePassword(password)` |
| `confirmPassword` | password | Must strictly match `password` (`"Passwords do not match."`) |
| `acceptedTerms` | checkbox | Must be `true` (`"Please agree to the Terms of Service and Privacy Policy."`) |

### `/admin/login` (`src/app/admin/login/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `username` | text | `validateRequired(username, "Username")` |
| `password` | password | `validatePassword(password)` |
| `rememberMe` | checkbox | Optional boolean |

### `/trainer/register` (`src/app/trainer/register/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `fullName` | text | `validateRequired(fullName, "Full name")` |
| `email` | email | `validateEmail(email)` |
| `phone` | text | `validatePhone(phone)` |
| `specialization` | text | `validateRequired(specialization, "Specialization")` |
| `hourlyRateInr` | number | Optional (`min="0"`, defaults to `0` if empty/non-positive) |

### `/brand/register` (`src/app/brand/register/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `businessName` | text | `validateRequired(businessName, "Business / Brand name")` |
| `businessEmail` | email | `validateEmail(businessEmail)` |
| `phone` | text | `validatePhone(phone)` |
| `category` | text | `validateRequired(category, "Business category")` |

### Credential Upload (`src/components/shared/CredentialUploadView.tsx`)
- File input accepts `.pdf,.png,.jpg,.jpeg`.
- Submitting with `files.length === 0` shows `"Please attach at least one credential document before submitting."`.

### Brand Add Product (`src/app/brand/(portal)/products/page.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `name` | text | `validateRequired(name, "Product name")` |
| `priceInr` | number | `validatePositiveNumber(priceInr, "Price (INR)")` |
| `sku` | text | `validateRequired(sku, "SKU")` |
| `category` | select | `"Gear" \| "Apparel" \| "Nutrition" \| "Recovery"` |
| `stock` | number | Clamped `Math.max(0, Number(stock) || 0)` |
| `subtitle`, `description`, `highlightsInput` | text | Optional (sensible defaults applied if omitted) |

### Profile & Settings (`src/components/shared/SettingsPanel.tsx`)
| Field | Type | Validation |
| :--- | :--- | :--- |
| `firstName` | text | `validateRequired(firstName, "First name")` |
| `email` | email | `validateEmail(email)` |
| `lastName`, `phone`, `fitnessGoal` | text | Optional |
