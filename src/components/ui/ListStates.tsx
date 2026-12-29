"use client";

import React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function ListLoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <Card className="p-6">
      <div
        className="flex items-center gap-2.5 text-xs text-[#B8B0A8]"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-4 w-4 animate-spin text-[#FF8A00]" />
        <span>{label}</span>
      </div>
    </Card>
  );
}

export function ListErrorState({ message }: { message: string }) {
  return (
    <Card className="border-rose-500/40 bg-rose-500/10 p-6">
      <div
        className="flex items-center gap-2.5 text-xs text-rose-300"
        role="alert"
      >
        <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
        <span>{message}</span>
      </div>
    </Card>
  );
}
