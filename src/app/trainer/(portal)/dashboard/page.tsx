"use client";

import React from "react";
import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/context/SessionContext";
import { trainerService } from "@/services/trainerService";
import { formatINR } from "@/utils/currency";

export default function TrainerDashboardPage() {
  const { currentUser, currentTrainerProfile, bookings } = useSession();
  const metrics = trainerService.computeTrainerMetrics(bookings);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            TRAINER OVERVIEW
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {currentUser?.firstName || "Coach"}
            </h1>
            {currentTrainerProfile && (
              <StatusBadge status={currentTrainerProfile.verificationStatus} />
            )}
          </div>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Manage your coaching schedule, client bookings, and INR earnings.
          </p>
        </div>
        <Link
          href="/trainer/availability"
          className="rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
        >
          Set availability
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Active clients"
          value={metrics.activeClients}
          hint="Current session"
        />
        <StatCard
          label="Sessions this week"
          value={metrics.sessionsThisWeek}
          hint="Scheduled bookings"
        />
        <StatCard
          label="Completion rate"
          value={`${metrics.completionRate}%`}
          hint="Session adherence"
        />
        <StatCard
          label="Monthly earnings"
          value={formatINR(metrics.monthlyEarningsInr)}
          hint="INR (₹) total"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="flex flex-col justify-between lg:col-span-8">
          <div>
            <h2 className="text-base font-bold text-white">Today&apos;s schedule</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">Upcoming booked coaching sessions</p>

            {bookings.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={CalendarDays}
                  title="No bookings found."
                  description="Publish your available hours in Trainer Availability so trainees can book sessions."
                  compact
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#3B3238]">
                {bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold text-[#FF8A00]">{b.timeRange}</span>
                      <div>
                        <p className="text-sm font-semibold text-white">{b.traineeName}</p>
                        <p className="text-xs text-[#B8B0A8]">
                          {b.sessionTitle} • {b.day}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-white">
                      {formatINR(b.feeInr)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/trainer/availability"
            className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
          >
            View schedule
          </Link>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-white">Client progress</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">Recent activity updates</p>

            {bookings.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={Users}
                  title="No clients assigned yet."
                  description="Client progress appears once bookings are active."
                  compact
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#3B3238]">
                {bookings.slice(0, 4).map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-white">{b.traineeName}</p>
                      <p className="text-[11px] text-[#B8B0A8]">{b.sessionTitle}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#FF8A00]">{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/trainer/bookings"
            className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
          >
            View bookings
          </Link>
        </Card>
      </div>
    </div>
  );
}
