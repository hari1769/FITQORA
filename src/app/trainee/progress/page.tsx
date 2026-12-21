"use client";

import React from "react";
import Link from "next/link";
import { Activity, IndianRupee } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function TraineeProgressPage() {
  const { loggedWorkouts, bookings, orders } = useSession();

  const totalMinutes = loggedWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0);
  const totalCalories = loggedWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
  const totalSpentInr =
    bookings.reduce((sum, b) => sum + b.feeInr, 0) +
    orders.reduce((sum, o) => sum + o.totalInr, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          FITNESS PROGRESS
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Progress &amp; Activity Log
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Review completed workouts, session bookings, and INR wellness spend.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Completed sessions" value={loggedWorkouts.length} hint="Current session" />
        <StatCard label="Total minutes" value={totalMinutes} hint="Active training" />
        <StatCard label="Calories burned" value={totalCalories} hint="Estimated total" />
        <StatCard label="Wellness spend" value={formatINR(totalSpentInr)} hint="INR (₹)" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold text-white">Workout history</h2>
          <div className="mt-4">
            {loggedWorkouts.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No workouts logged yet."
                description="Log sessions from Strength Foundations to track your training milestones."
                compact
                action={
                  <Link
                    href="/trainee/workouts/strength"
                    className="rounded-lg bg-[#FF8A00] px-4 py-2 text-xs font-semibold text-[#080B16]"
                  >
                    Go to Strength Foundations
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-[#3B3238]">
                {loggedWorkouts.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.sessionTitle}</p>
                      <p className="text-xs text-[#B8B0A8]">
                        {new Date(item.loggedAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#FF8A00]">
                        {item.durationMinutes} min
                      </p>
                      <p className="text-[11px] text-[#B8B0A8]">{item.caloriesBurned} kcal</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-white">Transactions &amp; bookings</h2>
          <div className="mt-4">
            {orders.length === 0 && bookings.length === 0 ? (
              <EmptyState
                icon={IndianRupee}
                title="No transactions available."
                description="Bookings and gear orders created during this session will appear here in INR."
                compact
              />
            ) : (
              <div className="divide-y divide-[#3B3238]">
                {bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Session: {b.sessionTitle}
                      </p>
                      <p className="text-[11px] text-[#B8B0A8]">
                        Trainer {b.trainerName} • {b.day}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#FF8A00]">
                      {formatINR(b.feeInr)}
                    </span>
                  </div>
                ))}
                {orders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-white">{o.productName}</p>
                      <p className="text-[11px] text-[#B8B0A8]">Qty {o.quantity} • Preview</p>
                    </div>
                    <span className="text-xs font-semibold text-[#FF8A00]">
                      {formatINR(o.totalInr)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
