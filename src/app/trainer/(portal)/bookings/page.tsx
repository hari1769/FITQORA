"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

const FILTERS = ["all", "upcoming", "completed", "cancelled"] as const;

export default function TrainerBookingsPage() {
  const { bookings, isHydrated } = useSession();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  const filtered =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            CLIENT SESSIONS
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Bookings
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Track trainee bookings and INR session fees.
          </p>
        </div>
        <Link
          href="/trainer/availability"
          className="rounded-lg bg-[#FF8A00] px-4 py-2 text-xs font-semibold text-[#080B16]"
        >
          Manage availability
        </Link>
      </div>

      <Card className="flex flex-wrap gap-2 p-3">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
              filter === f
                ? "bg-[#FF8A00] font-semibold text-[#080B16]"
                : "text-[#B8B0A8] hover:bg-[#392F30] hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </Card>

      {!isHydrated ? (
        <ListLoadingState label="Loading bookings..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No bookings found."
          description="Trainee bookings created against your availability slots will appear here."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
              <tr>
                <th className="px-5 py-3.5">Trainee</th>
                <th className="px-5 py-3.5">Session</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Fee (INR)</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B3238]">
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{b.traineeName}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{b.sessionTitle}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">
                    {b.day} • {b.timeRange}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#FF8A00]">
                    {formatINR(b.feeInr)}
                  </td>
                  <td className="px-5 py-3.5 capitalize text-white">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
