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
    return restClient.executeLocal(() => ({
      ...user,
      ...updates,
      fullName: [updates.firstName, updates.lastName].filter(Boolean).join(" "),
    }));
  },
};
