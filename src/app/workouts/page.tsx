"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { HeroVisual } from "@/components/common/HeroVisual";
import { Card } from "@/components/ui/Card";
import { workoutService } from "@/services/workoutService";

export default function PublicWorkoutsPage() {
  const programs = workoutService.getPrograms();

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Start tracking?" actionLabel="Get started" actionHref="/register" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 py-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            WORKOUTS &amp; TRAINING
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Workout &amp; Training
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Explore structured training tracks on FITQORA.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#3B3238] bg-[#29232A]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
                  FEATURED PROGRAM
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  Build strength that lasts.
                </h2>
                <p className="mt-2 text-xs text-[#B8B0A8]">
                  A progressive 8-week plan designed for a stronger, more confident you.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/workouts/strength"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-5 py-2.5 text-xs font-semibold text-[#080B16]"
                >
                  View program
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative min-h-[200px] lg:col-span-5">
              <HeroVisual variant="banner" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {programs.map((program) => (
            <Card key={program.id} className="flex flex-col justify-between">
              <div>
                <span className="text-2xl font-extrabold text-[#FF8A00]">{program.code}</span>
                <h3 className="mt-3 text-sm font-bold text-white">{program.title}</h3>
                <p className="mt-1.5 text-xs text-[#B8B0A8]">{program.subtitle}</p>
              </div>
              <Link
                href="/workouts/strength"
                className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2 text-xs font-semibold text-[#FFF5E8]"
              >
                View details
              </Link>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
