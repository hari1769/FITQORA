"use client";

import React, { useState } from "react";
import { Dumbbell, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { InputField } from "@/components/ui/InputField";
import { formatINR } from "@/utils/currency";

interface TrainerProgramDraft {
  id: string;
  title: string;
  durationWeeks: number;
  feeInr: number;
}

export default function TrainerTrainingPage() {
  const [programs, setPrograms] = useState<TrainerProgramDraft[]>([]);
  const [title, setTitle] = useState("");
  const [weeks, setWeeks] = useState("6");
  const [feeInr, setFeeInr] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setPrograms((prev) => [
      {
        id: `tprog_${Date.now()}`,
        title: title.trim(),
        durationWeeks: Number(weeks) || 4,
        feeInr: Number(feeInr) || 0,
      },
      ...prev,
    ]);
    setTitle("");
    setFeeInr("");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          COACHING PROGRAMS
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Training Management
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Create custom coaching packages priced in INR (₹).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <h2 className="text-base font-bold text-white">Create training package</h2>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <InputField
              label="Program title"
              placeholder="e.g., 6-Week Strength Rebuild"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Duration (weeks)"
                type="number"
                min="1"
                value={weeks}
                onChange={(e) => setWeeks(e.target.value)}
              />
              <InputField
                label="Price (INR ₹)"
                type="number"
                min="0"
                placeholder="e.g., 2499"
                value={feeInr}
                onChange={(e) => setFeeInr(e.target.value)}
              />
            </div>
            <Button type="submit" fullWidth>
              <Plus className="h-4 w-4" />
              Add program
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7">
          <h2 className="text-base font-bold text-white">Your coaching packages</h2>
          <div className="mt-4">
            {programs.length === 0 ? (
              <EmptyState
                icon={Dumbbell}
                title="No training programs created yet."
                description="Use the form on the left to add a coaching package in your active browser session."
                compact
              />
            ) : (
              <div className="divide-y divide-[#3B3238]">
                {programs.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{p.title}</p>
                      <p className="text-xs text-[#B8B0A8]">{p.durationWeeks} weeks</p>
                    </div>
                    <span className="text-sm font-bold text-[#FF8A00]">
                      {formatINR(p.feeInr)}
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
