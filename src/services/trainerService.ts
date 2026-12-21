import {
  ApiResponse,
  AvailabilitySlot,
  BookingItem,
  CredentialFileItem,
  TrainerProfile,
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
  async createDraftProfile(input: TrainerRegistrationInput): Promise<ApiResponse<TrainerProfile>> {
    return restClient.executeLocal(() => ({
      id: `trn_${Date.now()}`,
      userId: input.userId,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      specialization: input.specialization.trim(),
      hourlyRateInr: input.hourlyRateInr ?? 0,
      bio: "",
      verificationStatus: "pending",
      credentials: [],
      submittedAt: new Date().toISOString(),
    }));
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
