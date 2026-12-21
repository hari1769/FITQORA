"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSession } from "@/context/SessionContext";
import { workoutService } from "@/services/workoutService";

export default function StrengthTrainingPage() {
  const { trainers, loggedWorkouts, logWorkoutSession } = useSession();
  const program = workoutService.getProgramById("strength-foundations")!;
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loggingId, setLoggingId] = useState<string | null>(null);

  const verifiedTrainer = trainers.find((t) => t.verificationStatus === "verified") ?? trainers[0];

  const handleLogSession = async (sessionId: string, title: string, durationMinutes: number) => {
    setLoggingId(sessionId);
    const estimatedCalories = Math.round(durationMinutes * 7.5);
    const res = await logWorkoutSession({
      programId: program.id,
      sessionTitle: title,
      durationMinutes,
      caloriesBurned: estimatedCalories,
    });
    setLoggingId(null);
    if (res.ok) {
      setFeedback(`Logged "${title}" (${durationMinutes} min) to your session progress.`);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/trainee/workouts"
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        WORKOUTS / STRENGTH DETAILS
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {program.title}
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">{program.subtitle}</p>
        </div>
        <Button
          onClick={() =>
            handleLogSession(
              program.sessions[0].id,
              program.sessions[0].title,
              program.sessions[0].durationMinutes
            )
          }
          loading={loggingId === program.sessions[0].id}
        >
          Start program session
        </Button>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF8A00]/40 bg-[#FF8A00]/10 px-4 py-2.5 text-xs font-medium text-[#FF9D16]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8A00]" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Overview + Trainer Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="space-y-5 lg:col-span-8">
          <div>
            <h2 className="text-base font-bold text-white">Your stronger start</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B8B0A8]">{program.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
                DURATION
              </p>
              <p className="mt-1.5 text-xl font-bold text-white">{program.durationWeeks} weeks</p>
              <p className="mt-1 text-[11px] font-medium text-[#FF8A00]">4 sessions/wk</p>
            </div>
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
                LEVEL
              </p>
              <p className="mt-1.5 text-xl font-bold text-white">{program.level}</p>
              <p className="mt-1 text-[11px] font-medium text-[#FF8A00]">Full guidance</p>
            </div>
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
                COMMITMENT
              </p>
              <p className="mt-1.5 text-xl font-bold text-white">{program.daysPerWeek} days</p>
              <p className="mt-1 text-[11px] font-medium text-[#FF8A00]">Per week</p>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
              TRAINER
            </p>
            {verifiedTrainer ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF8A00]/20 text-xs font-bold text-[#FF8A00]">
                    {verifiedTrainer.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{verifiedTrainer.fullName}</p>
                    <p className="text-xs text-[#B8B0A8]">{verifiedTrainer.specialization}</p>
                  </div>
                </div>
                <p className="text-xs text-[#B8B0A8]">
                  Registered in your active browser session.
                </p>
              </div>
            ) : (
              <div className="mt-3">
                <EmptyState
                  icon={Users}
                  title="No trainers available."
                  description="No trainers have registered in this session yet."
                  compact
                />
              </div>
            )}
          </div>
          <Link
            href="/trainee/trainers"
            className="mt-4 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
          >
            Discover trainers
          </Link>
        </Card>
      </div>

      {/* Your First Week */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Your first week</h2>
          <span className="text-xs text-[#B8B0A8]">
            {loggedWorkouts.length} session(s) logged
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#3B3238]">
          {program.sessions.map((session) => {
            const doneCount = loggedWorkouts.filter(
              (w) => w.sessionTitle === session.title
            ).length;
            return (
              <div
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-6">
                  <span className="w-12 text-[11px] font-bold uppercase tracking-wider text-[#FF8A00]">
                    {session.dayLabel}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{session.title}</p>
                    <p className="text-xs text-[#B8B0A8]">{session.focus}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#B8B0A8]">{session.durationMinutes} min</span>
                  <Button
                    size="sm"
                    variant={doneCount > 0 ? "secondary" : "primary"}
                    loading={loggingId === session.id}
                    onClick={() =>
                      handleLogSession(session.id, session.title, session.durationMinutes)
                    }
                  >
                    {doneCount > 0 ? `Completed (${doneCount})` : "Log session"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
