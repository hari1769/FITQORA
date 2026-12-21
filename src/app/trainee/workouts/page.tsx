"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { HeroVisual } from "@/components/common/HeroVisual";
import { workoutService } from "@/services/workoutService";

const CATEGORIES = ["All", "Strength", "Conditioning", "Mobility"] as const;

export default function TraineeWorkoutsPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const programs = workoutService.getPrograms();
  const filtered =
    filter === "All" ? programs : programs.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            WORKOUTS &amp; TRAINING
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Workout &amp; Training
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Structured programs designed around your fitness goals.
          </p>
        </div>
        <Link
          href="/trainee/workouts/strength"
          className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
        >
          Strength Foundations
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Hero Program Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#3B3238] bg-[#29232A]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
                FEATURED PROGRAM
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Build strength that lasts.
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-[#B8B0A8]">
                A progressive 8-week plan designed for a stronger, more confident you.
              </p>
              <p className="mt-3 text-[11px] font-medium text-[#FF9D16]">
                8 weeks • Beginner / Intermediate • 4 days / week
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/trainee/workouts/strength"
                className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-5 py-2.5 text-xs font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
              >
                View program
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[210px] lg:col-span-5">
            <HeroVisual variant="banner" />
          </div>
        </div>
      </div>

      {/* Explore Programs */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Explore programs</h2>
            <p className="text-xs text-[#B8B0A8]">Pick the right plan for your energy.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  filter === cat
                    ? "bg-[#FF8A00] text-[#080B16] font-semibold"
                    : "border border-[#3B3238] bg-[#29232A] text-[#B8B0A8] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {filtered.map((program, idx) => (
            <Card key={program.id} className="flex flex-col justify-between overflow-hidden p-0">
              <div
                className={`px-5 py-6 ${
                  idx === 0
                    ? "bg-gradient-to-br from-[#FF8A00]/25 to-[#29232A]"
                    : "bg-[#392F30]"
                }`}
              >
                <span className="text-3xl font-extrabold text-[#FF8A00]">{program.code}</span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-sm font-bold text-white">{program.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8B0A8]">
                    {program.subtitle}
                  </p>
                  <p className="mt-3 text-[11px] font-medium text-[#FF9D16]">
                    {program.durationWeeks} weeks • {program.level}
                  </p>
                </div>
                <Link
                  href="/trainee/workouts/strength"
                  className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
                >
                  View details
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
