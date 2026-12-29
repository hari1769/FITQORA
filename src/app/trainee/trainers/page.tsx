"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Search, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function TraineeTrainersPage() {
  const { trainers, availabilitySlots, bookTrainerSlot, isHydrated } = useSession();
  const [query, setQuery] = useState("");
  const [bookedNotice, setBookedNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainers.filter(
      (t) =>
        !q ||
        t.fullName.toLowerCase().includes(q) ||
        t.specialization.toLowerCase().includes(q)
    );
  }, [trainers, query]);

  const activeSlots = availabilitySlots.filter((s) => s.enabled);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          COACHING &amp; MENTORSHIP
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Trainer Discovery
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Find certified trainers and book open training hours in INR (₹).
        </p>
      </div>

      <Card className="p-3 sm:p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8B0A8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by trainer name or specialization..."
            className="w-full rounded-lg border border-[#4A3E44] bg-[#392F30] py-2 pl-9 pr-3 text-xs text-white placeholder-[#B8B0A8] outline-none focus:border-[#FF8A00]"
          />
        </div>
      </Card>

      {bookedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF8A00]/40 bg-[#FF8A00]/10 px-4 py-2.5 text-xs text-[#FF9D16]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8A00]" />
          <span>{bookedNotice}</span>
        </div>
      )}

      {!isHydrated ? (
        <ListLoadingState label="Loading trainers..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No trainers available."
          description="No trainer profiles exist yet. Trainers registered during this session will appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((trainer) => (
            <Card key={trainer.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">{trainer.fullName}</h2>
                  <p className="text-xs text-[#B8B0A8]">{trainer.specialization}</p>
                </div>
                <StatusBadge status={trainer.verificationStatus} />
              </div>

              <div className="flex items-center justify-between border-y border-[#3B3238] py-3 text-xs">
                <span className="text-[#B8B0A8]">Session rate</span>
                <span className="font-bold text-white">{formatINR(trainer.hourlyRateInr)}</span>
              </div>

              {activeSlots.length === 0 ? (
                <p className="flex items-center gap-2 text-xs text-[#B8B0A8]">
                  <CalendarDays className="h-4 w-4 text-[#FF8A00]" />
                  No open availability slots configured yet.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF8A00]">
                    Available slots
                  </p>
                  {activeSlots.slice(0, 3).map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between rounded-lg border border-[#3B3238] bg-[#101522] px-3 py-2"
                    >
                      <span className="text-xs text-white">
                        {slot.day} • {slot.startTime}–{slot.endTime}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => {
                          bookTrainerSlot({ trainer, slot });
                          setBookedNotice(
                            `Booked ${slot.day} (${slot.startTime}–${slot.endTime}) with ${trainer.fullName}.`
                          );
                        }}
                      >
                        Book
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
