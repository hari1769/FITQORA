"use client";

import React, { useState } from "react";
import { CalendarDays, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { WEEKDAYS } from "@/services/trainerService";
import { Weekday } from "@/types";

export default function TrainerAvailabilityPage() {
  const {
    availabilitySlots,
    addAvailabilitySlot,
    toggleAvailabilitySlot,
    removeAvailabilitySlot,
  } = useSession();

  const [day, setDay] = useState<Weekday>("Monday");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [title, setTitle] = useState("1-on-1 Strength Coaching");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime) return;
    setSaving(true);
    const res = await addAvailabilitySlot({
      day,
      startTime,
      endTime,
      title: title.trim(),
      enabled: true,
    });
    setSaving(false);
    if (res.ok) {
      setFeedback(`Added ${day} slot (${startTime} – ${endTime}).`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            YOUR SCHEDULE
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Trainer Availability
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Set your open coaching hours so trainees can reserve sessions.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF8A00]/40 bg-[#FF8A00]/10 px-4 py-2.5 text-xs text-[#FF9D16]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8A00]" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Weekly Calendar Grid */}
        <Card className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Weekly calendar</h2>
            <span className="text-xs text-[#B8B0A8]">
              {availabilitySlots.length} slot(s) configured
            </span>
          </div>

          {availabilitySlots.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No availability slots set yet."
              description="Add a weekly coaching window using the availability builder on the right."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {WEEKDAYS.map((weekday) => {
                const daySlots = availabilitySlots.filter((s) => s.day === weekday);
                return (
                  <div
                    key={weekday}
                    className="min-h-[140px] rounded-xl border border-[#3B3238] bg-[#101522] p-3"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF8A00]">
                      {weekday.slice(0, 3)}
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {daySlots.length === 0 ? (
                        <p className="text-[11px] text-[#B8B0A8]">Unavailable</p>
                      ) : (
                        daySlots.map((slot) => (
                          <div
                            key={slot.id}
                            className={`rounded-lg border p-2 text-[11px] ${
                              slot.enabled
                                ? "border-[#FF8A00]/50 bg-[#3a2211] text-white"
                                : "border-[#3B3238] bg-[#29232A] text-[#B8B0A8]"
                            }`}
                          >
                            <p className="font-semibold">{slot.title}</p>
                            <p className="mt-0.5 text-[10px] text-[#FF9D16]">
                              {slot.startTime} – {slot.endTime}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Right Side: Add Slot + Day Overview */}
        <Card className="space-y-5 lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-white">Your availability</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">Select and add open coaching hours</p>
          </div>

          <form onSubmit={handleAddSlot} className="space-y-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#FFF5E8]">Day of week</label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as Weekday)}
                className="w-full rounded-lg border border-[#4A3E44] bg-[#392F30] px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF8A00]"
              >
                {WEEKDAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Start time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
              <InputField
                label="End time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

            <InputField
              label="Session label"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Strength Coaching"
            />

            <Button type="submit" fullWidth loading={saving}>
              <Plus className="h-4 w-4" />
              Add slot
            </Button>
          </form>

          {availabilitySlots.length > 0 && (
            <div className="space-y-2 border-t border-[#3B3238] pt-4">
              {availabilitySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-lg border border-[#3B3238] bg-[#101522] px-3 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleAvailabilitySlot(slot.id)}
                    className="text-left cursor-pointer"
                  >
                    <span className="font-semibold text-white">{slot.day}</span>
                    <span className="ml-2 text-[#FF8A00]">
                      {slot.startTime}–{slot.endTime}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeAvailabilitySlot(slot.id)}
                    aria-label="Remove slot"
                    className="text-[#B8B0A8] hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
