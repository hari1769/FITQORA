export type PublicRole = "trainee" | "trainer" | "brand";
export type UserRole = PublicRole | "admin";

export type VerificationStatus = "pending" | "in_review" | "verified" | "rejected";

export interface SessionUser {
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
  createdAt: string;
}

export interface CredentialFileItem {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
  uploadedAt: string;
}

export interface TrainerProfile {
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
  submittedAt: string;
}

export interface AvailabilitySlot {
  id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  title: string;
  enabled: boolean;
}

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface BrandProfile {
  id: string;
  userId: string;
  businessName: string;
  businessEmail: string;
  phone: string;
  category: string;
  gstNumber?: string;
  verificationStatus: VerificationStatus;
  credentials: CredentialFileItem[];
  submittedAt: string;
}

export type ProductCategory = "Gear" | "Apparel" | "Nutrition" | "Recovery";

export interface ProductItem {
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
  createdAt: string;
}

export interface WorkoutProgram {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  durationWeeks: number;
  level: "Beginner" | "Intermediate" | "All levels";
  daysPerWeek: number;
  category: "Strength" | "Conditioning" | "Mobility";
  sessions: WorkoutSessionTemplate[];
}

export interface WorkoutSessionTemplate {
  id: string;
  dayLabel: string;
  title: string;
  durationMinutes: number;
  focus: string;
}

export interface LoggedWorkout {
  id: string;
  programId: string;
  sessionTitle: string;
  durationMinutes: number;
  caloriesBurned: number;
  loggedAt: string;
}

export interface BookingItem {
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

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  buyerName: string;
  quantity: number;
  totalInr: number;
  status: "pending" | "fulfilled" | "cancelled";
  createdAt: string;
}

export interface VerificationRequest {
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

export interface NotificationSettings {
  workoutReminders: boolean;
  bookingUpdates: boolean;
  productAnnouncements: boolean;
  weeklyDigest: boolean;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
