"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function AdminAnalyticsPage() {
  const { orders, bookings, loggedWorkouts, verificationRequests } = useSession();

  const gmvInr =
    orders.reduce((sum, o) => sum + o.totalInr, 0) +
    bookings.reduce((sum, b) => sum + b.feeInr, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          PLATFORM TELEMETRY
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Admin Analytics
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Session-derived platform metrics formatted in INR (₹).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Gross volume (INR)" value={formatINR(gmvInr)} hint="Orders + bookings" />
        <StatCard label="Bookings" value={bookings.length} hint="Coaching sessions" />
        <StatCard label="Workouts logged" value={loggedWorkouts.length} hint="Trainee sessions" />
        <StatCard
          label="Verification cases"
          value={verificationRequests.length}
          hint="Submitted applications"
        />
      </div>

      <Card>
        <h2 className="text-base font-bold text-white">Transaction ledger</h2>
        <div className="mt-4">
          {orders.length === 0 && bookings.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No transactions available."
              description="Platform analytics remain empty until real or session transactions are recorded."
              compact
            />
          ) : (
            <div className="divide-y divide-[#3B3238] text-xs">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-3">
                  <span className="text-white">
                    {o.id} — {o.productName}
                  </span>
                  <span className="font-bold text-[#FF8A00]">{formatINR(o.totalInr)}</span>
                </div>
              ))}
              {bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-3">
                  <span className="text-white">
                    Booking — {b.sessionTitle} ({b.trainerName})
                  </span>
                  <span className="font-bold text-[#FF8A00]">{formatINR(b.feeInr)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
