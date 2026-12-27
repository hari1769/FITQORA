import {
  ApiResponse,
  AvailabilitySlot,
  BookingItem,
  CredentialFileItem,
  TrainerProfile,
  VerificationStatus,
  Weekday,
} from "@/types";
import { restClient } from "./apiClient";

export interface TrainerRegistrationInput {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string;
  hourlyRateInr?: number;
}

interface BackendTrainerProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  specialization: string;
  hourlyRateInr: number;
  bio: string;
  verificationStatus: string;
  createdAt: string;
  updatedAt: string;
}

function toTrainerProfile(
  profile: BackendTrainerProfile,
  existingCredentials: CredentialFileItem[] = []
): TrainerProfile {
  const status: VerificationStatus =
    profile.verificationStatus === "in_review" ||
    profile.verificationStatus === "verified" ||
    profile.verificationStatus === "rejected"
      ? profile.verificationStatus
      : "pending";

  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    specialization: profile.specialization,
    hourlyRateInr: profile.hourlyRateInr,
    bio: profile.bio ?? "",
    verificationStatus: status,
    credentials: existingCredentials,
    submittedAt: profile.updatedAt ?? profile.createdAt,
  };
}

export const WEEKDAYS: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const trainerService = {
  async getMyProfile(
    existingCredentials: CredentialFileItem[] = []
  ): Promise<ApiResponse<TrainerProfile | null>> {
    const res = await restClient.request<{ profile: BackendTrainerProfile | null }>({
      method: "GET",
      path: "/api/v1/trainers/profile/me",
      auth: true,
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to load trainer profile." };
    }

    return {
      ok: true,
      data: res.data.profile ? toTrainerProfile(res.data.profile, existingCredentials) : null,
    };
  },

  async saveProfile(
    input: Omit<TrainerRegistrationInput, "userId">,
    existingCredentials: CredentialFileItem[] = []
  ): Promise<ApiResponse<TrainerProfile>> {
    const res = await restClient.request<{ profile: BackendTrainerProfile }>({
      method: "POST",
      path: "/api/v1/trainers/profile",
      body: {
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        specialization: input.specialization.trim(),
        hourlyRateInr: input.hourlyRateInr ?? 0,
      },
      auth: true,
    });

    if (!res.ok || !res.data?.profile) {
      return { ok: false, error: res.error || "Unable to save trainer profile." };
    }

    return {
      ok: true,
      data: toTrainerProfile(res.data.profile, existingCredentials),
    };
  },

  async attachCredentials(
    profile: TrainerProfile,
    files: CredentialFileItem[]
  ): Promise<ApiResponse<TrainerProfile>> {
    return restClient.executeLocal(() => ({
      ...profile,
      credentials: files,
      verificationStatus: "pending",
      submittedAt: new Date().toISOString(),
    }));
  },

  async addAvailabilitySlot(
    slots: AvailabilitySlot[],
    newSlot: Omit<AvailabilitySlot, "id">
  ): Promise<ApiResponse<AvailabilitySlot[]>> {
    return restClient.executeLocal(() => [
      ...slots,
      { ...newSlot, id: `slot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
    ]);
  },

  computeTrainerMetrics(bookings: BookingItem[]) {
    const activeClients = new Set(bookings.map((b) => b.traineeName)).size;
    const completed = bookings.filter((b) => b.status === "completed").length;
    const completionRate = bookings.length > 0 ? Math.round((completed / bookings.length) * 100) : 0;
    const monthlyEarningsInr = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.feeInr, 0);

    return {
      activeClients,
      sessionsThisWeek: bookings.length,
      completionRate,
      monthlyEarningsInr,
    };
  },
};
