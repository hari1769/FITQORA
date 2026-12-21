import { ApiResponse, LoggedWorkout, WorkoutProgram } from "@/types";
import { restClient } from "./apiClient";

/**
 * UI structural curriculum definitions for workout screens (not user records or fake profiles).
 */
export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: "strength-foundations",
    code: "01",
    title: "Strength Foundations",
    subtitle: "Guided weightlifting to build core power and posture.",
    description:
      "Build strength, improve posture, and gain confidence with structured compound lifts designed to meet you where you are.",
    durationWeeks: 8,
    level: "Beginner",
    daysPerWeek: 4,
    category: "Strength",
    sessions: [
      {
        id: "day-1",
        dayLabel: "DAY 1",
        title: "Upper body strength",
        durationMinutes: 45,
        focus: "Presses, rows, and scapular stability",
      },
      {
        id: "day-2",
        dayLabel: "DAY 2",
        title: "Lower body foundations",
        durationMinutes: 45,
        focus: "Goblet squats, hinge mechanics, and core bracing",
      },
      {
        id: "day-3",
        dayLabel: "DAY 3",
        title: "Active recovery",
        durationMinutes: 30,
        focus: "Thoracic mobility, hip openers, and zone-2 walk",
      },
      {
        id: "day-4",
        dayLabel: "DAY 4",
        title: "Full body strength",
        durationMinutes: 50,
        focus: "Integrated push-pull patterns and carries",
      },
    ],
  },
  {
    id: "full-body-burn",
    code: "02",
    title: "Full Body Burn",
    subtitle: "Dynamic intervals built to boost endurance and stamina.",
    description:
      "High-efficiency circuit conditioning combining bodyweight power with controlled recovery blocks.",
    durationWeeks: 6,
    level: "Intermediate",
    daysPerWeek: 4,
    category: "Conditioning",
    sessions: [
      {
        id: "fb-1",
        dayLabel: "DAY 1",
        title: "Metabolic circuit A",
        durationMinutes: 35,
        focus: "Full-body intervals and heart rate control",
      },
      {
        id: "fb-2",
        dayLabel: "DAY 2",
        title: "Core & posterior chain",
        durationMinutes: 35,
        focus: "Anti-rotation holds and glute-hamstring work",
      },
      {
        id: "fb-3",
        dayLabel: "DAY 3",
        title: "Tempo conditioning",
        durationMinutes: 40,
        focus: "Sustained aerobic intervals",
      },
      {
        id: "fb-4",
        dayLabel: "DAY 4",
        title: "Athletic finisher",
        durationMinutes: 40,
        focus: "Power complexes and mobility cooldown",
      },
    ],
  },
  {
    id: "mobility-reset",
    code: "03",
    title: "Mobility Reset",
    subtitle: "Restore joint range, balance, and daily movement quality.",
    description:
      "Guided joint-by-joint mobility sequences to relieve stiffness and support heavier training.",
    durationWeeks: 4,
    level: "All levels",
    daysPerWeek: 3,
    category: "Mobility",
    sessions: [
      {
        id: "mr-1",
        dayLabel: "DAY 1",
        title: "Spine & shoulder flow",
        durationMinutes: 25,
        focus: "Thoracic rotation and overhead reach",
      },
      {
        id: "mr-2",
        dayLabel: "DAY 2",
        title: "Hips & ankle decompression",
        durationMinutes: 25,
        focus: "90/90 transitions and deep squat prep",
      },
      {
        id: "mr-3",
        dayLabel: "DAY 3",
        title: "Full-body recovery flow",
        durationMinutes: 30,
        focus: "Breathwork and active stretching",
      },
    ],
  },
];

export const workoutService = {
  getPrograms(): WorkoutProgram[] {
    return WORKOUT_PROGRAMS;
  },

  getProgramById(id: string): WorkoutProgram | undefined {
    return WORKOUT_PROGRAMS.find((p) => p.id === id);
  },

  async logWorkout(input: {
    programId: string;
    sessionTitle: string;
    durationMinutes: number;
    caloriesBurned: number;
  }): Promise<ApiResponse<LoggedWorkout>> {
    return restClient.executeLocal(() => ({
      id: `wrk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      programId: input.programId,
      sessionTitle: input.sessionTitle,
      durationMinutes: input.durationMinutes,
      caloriesBurned: input.caloriesBurned,
      loggedAt: new Date().toISOString(),
    }));
  },
};
