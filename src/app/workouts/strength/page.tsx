"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { Card } from "@/components/ui/Card";
import { workoutService } from "@/services/workoutService";

export default function PublicStrengthPage() {
  const program = workoutService.getProgramById("strength-foundations")!;

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Track your sessions" actionLabel="Log in" actionHref="/login" />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-6 py-8">
        <Link
          href="/workouts"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          WORKOUTS / STRENGTH DETAILS
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{program.title}</h1>
            <p className="mt-1 text-xs text-[#B8B0A8]">{program.subtitle}</p>
          </div>
          <Link
            href="/register"
            className="rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16]"
          >
            Start program
          </Link>
        </div>

        <Card className="space-y-4">
          <h2 className="text-base font-bold text-white">Your stronger start</h2>
          <p className="text-xs leading-relaxed text-[#B8B0A8]">{program.description}</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] uppercase text-[#B8B0A8]">DURATION</p>
              <p className="mt-1 text-lg font-bold text-white">{program.durationWeeks} weeks</p>
            </div>
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] uppercase text-[#B8B0A8]">LEVEL</p>
              <p className="mt-1 text-lg font-bold text-white">{program.level}</p>
            </div>
            <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
              <p className="text-[10px] uppercase text-[#B8B0A8]">COMMITMENT</p>
              <p className="mt-1 text-lg font-bold text-white">{program.daysPerWeek} days</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-white">Your first week</h2>
          <div className="mt-4 divide-y divide-[#3B3238]">
            {program.sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-3 text-xs">
                <div className="flex items-center gap-5">
                  <span className="font-bold text-[#FF8A00]">{s.dayLabel}</span>
                  <span className="font-semibold text-white">{s.title}</span>
                </div>
                <span className="text-[#B8B0A8]">{s.durationMinutes} min</span>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
