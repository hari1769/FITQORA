"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Dumbbell } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { HeroVisual } from "@/components/common/HeroVisual";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

const WEEK_LABELS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function TraineeDashboardPage() {
  const { currentUser, loggedWorkouts, bookings } = useSession();

  const metrics = useMemo(() => {
    const activeMinutes = loggedWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0);
    const caloriesBurned = loggedWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    const weeklyDone = Math.min(loggedWorkouts.length, 4);
    const weeklyPct = Math.round((weeklyDone / 4) * 100);
    const streakDays = loggedWorkouts.length > 0 ? Math.min(loggedWorkouts.length, 7) : 0;
    return { activeMinutes, caloriesBurned, weeklyDone, weeklyPct, streakDays };
  }, [loggedWorkouts]);

  const dailyMinutes = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    loggedWorkouts.forEach((w) => {
      const d = new Date(w.loggedAt).getDay();
      const idx = d === 0 ? 6 : d - 1;
      buckets[idx] += w.durationMinutes;
    });
    return buckets;
  }, [loggedWorkouts]);

  const maxMinutes = Math.max(...dailyMinutes, 30);

  return (
    <div className="space-y-6">
      {/* Greeting Header matching Reference 4 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            YOUR OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#FFF5E8] sm:text-3xl">
            Good morning, {currentUser?.firstName || "Alex"} 👋
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Here&apos;s what&apos;s happening on your fitness journey today.
          </p>
        </div>
        <Link
          href="/trainee/settings"
          className="rounded-lg border border-[#FFF5E8]/15 bg-[#29232A] px-4 py-2 text-xs font-semibold text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
        >
          View profile
        </Link>
      </div>

      {/* Top Row: Next Workout Card + Weekly Goal Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-[#FFF5E8]/10 bg-[#29232A] lg:col-span-8">
          <div className="grid h-full grid-cols-1 sm:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:col-span-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
                  YOUR NEXT WORKOUT
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FFF5E8]">
                  Strength starts here.
                </h2>
                <p className="mt-1.5 text-xs text-[#B8B0A8]">
                  Upper body strength • 45 min
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/trainee/workouts/strength"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16] transition-colors hover:bg-[#FF9D16]"
                >
                  Start workout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[175px] sm:col-span-5">
              <HeroVisual variant="banner" />
            </div>
          </div>
        </div>

        <Card className="flex flex-col justify-between lg:col-span-4">
          <div>
            <p className="text-xs font-semibold text-[#FFF5E8]">Weekly goal</p>
            <p className="mt-2 text-2xl font-bold text-[#FFF5E8]">
              {metrics.weeklyDone} / 4 workouts
            </p>
            <p className="mt-1 text-xs text-[#B8B0A8]">
              {loggedWorkouts.length === 0
                ? "Log your first session to reach your goal."
                : "Keep training to reach your weekly goal."}
            </p>
          </div>
          <div className="mt-6 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#392F30]">
              <div
                className="h-full rounded-full bg-[#FF8A00] transition-all"
                style={{ width: `${metrics.weeklyPct}%` }}
              />
            </div>
            <p className="text-[11px] font-semibold text-[#FF8A00]">
              {metrics.weeklyPct}% complete
            </p>
          </div>
        </Card>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Workouts"
          value={loggedWorkouts.length}
          hint={loggedWorkouts.length > 0 ? "Logged this week" : "No sessions yet"}
        />
        <StatCard
          label="Active minutes"
          value={metrics.activeMinutes}
          hint="Total session time"
        />
        <StatCard
          label="Calories burned"
          value={metrics.caloriesBurned}
          hint="Your total this month"
        />
        <StatCard
          label="Current streak"
          value={`${metrics.streakDays} days`}
          hint={metrics.streakDays > 0 ? "Keep the momentum going" : "Start today"}
        />
      </div>

      {/* Bottom Row: Weekly Activity Bar Chart + Coming Up */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#FFF5E8]">Your activity</h2>
              <p className="mt-0.5 text-xs text-[#B8B0A8]">Training minutes this week</p>
            </div>
            <Link
              href="/trainee/workouts"
              className="text-xs font-semibold text-[#FF8A00] hover:text-[#FF9D16] hover:underline"
            >
              Log workout
            </Link>
          </div>

          {loggedWorkouts.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={Dumbbell}
                title="No workouts logged yet."
                description="Start a Strength Foundations or Mobility Reset session to populate your weekly activity chart."
                compact
                action={
                  <Link
                    href="/trainee/workouts/strength"
                    className="rounded-lg bg-[#FF8A00] px-4 py-2 text-xs font-semibold text-[#080B16] hover:bg-[#FF9D16]"
                  >
                    Open Strength Foundations
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid h-48 grid-cols-7 items-end gap-3 pt-4">
              {WEEK_LABELS.map((day, idx) => {
                const mins = dailyMinutes[idx];
                const heightPct = mins > 0 ? Math.max(14, Math.round((mins / maxMinutes) * 100)) : 8;
                const isPeak = mins > 0 && mins === Math.max(...dailyMinutes);
                return (
                  <div key={day} className="flex h-full flex-col items-center justify-end gap-2">
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        title={`${day}: ${mins} min`}
                        className={`w-full max-w-[30px] rounded-t-md transition-all ${
                          isPeak
                            ? "bg-[#FF8A00]"
                            : mins > 0
                            ? "bg-[#9E5D20]"
                            : "bg-[#392F30]"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[#B8B0A8]">{day}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-5">
          <div>
            <h2 className="text-base font-bold text-[#FFF5E8]">Coming up</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">Upcoming scheduled sessions</p>

            {bookings.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={CalendarDays}
                  title="No bookings found."
                  description="Explore workouts or discover verified trainers to schedule upcoming sessions."
                  compact
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#FFF5E8]/10">
                {bookings.slice(0, 3).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-[#FFF5E8]">
                        {booking.sessionTitle}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#B8B0A8]">
                        {booking.trainerName} • {booking.day} ({booking.timeRange})
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#FF8A00]">
                      {formatINR(booking.feeInr)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/trainee/workouts"
            className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#FFF5E8]/15 bg-[#392F30]/60 px-4 py-2.5 text-xs font-semibold text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
          >
            Explore workouts
          </Link>
        </Card>
      </div>
    </div>
  );
}
