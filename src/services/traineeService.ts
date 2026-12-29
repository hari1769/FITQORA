import { ApiResponse, BookingItem, LoggedWorkout, SessionUser } from "@/types";
import { restClient } from "./apiClient";

export interface TraineeStatsSummary {
  workoutsCompleted: number;
  activeMinutes: number;
  caloriesBurned: number;
  currentStreakDays: number;
  weeklyGoalTarget: number;
  weeklyWorkoutsDone: number;
  totalSpentInr: number;
}

interface BackendUserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  fitnessGoal?: string | null;
}

export const traineeService = {
  async computeSummary(
    workouts: LoggedWorkout[],
    bookings: BookingItem[]
  ): Promise<ApiResponse<TraineeStatsSummary>> {
    return restClient.executeLocal(() => {
      const activeMinutes = workouts.reduce((sum, w) => sum + w.durationMinutes, 0);
      const caloriesBurned = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
      const totalSpentInr = bookings
        .filter((b) => b.status !== "cancelled")
        .reduce((sum, b) => sum + b.feeInr, 0);

      return {
        workoutsCompleted: workouts.length,
        activeMinutes,
        caloriesBurned,
        currentStreakDays: workouts.length > 0 ? Math.min(workouts.length, 7) : 0,
        weeklyGoalTarget: 4,
        weeklyWorkoutsDone: Math.min(workouts.length, 4),
        totalSpentInr,
      };
    });
  },

  async updateProfile(
    user: SessionUser,
    updates: Pick<SessionUser, "firstName" | "lastName" | "email" | "phone" | "fitnessGoal">
  ): Promise<ApiResponse<SessionUser>> {
    const fullName = [updates.firstName, updates.lastName]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" ");

    const res = await restClient.request<BackendUserProfile>({
      method: "PATCH",
      path: "/api/v1/users/me",
      auth: true,
      body: {
        name: fullName,
        email: updates.email.trim(),
        phone: updates.phone.trim(),
        fitnessGoal: (updates.fitnessGoal ?? "").trim(),
      },
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to save profile changes." };
    }

    const parts = res.data.name.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] ?? updates.firstName.trim();
    const lastName = parts.slice(1).join(" ");

    return {
      ok: true,
      data: {
        ...user,
        fullName: res.data.name.trim(),
        firstName,
        lastName,
        email: res.data.email,
        phone: res.data.phone ?? "",
        fitnessGoal: res.data.fitnessGoal ?? "",
      },
    };
  },
};
