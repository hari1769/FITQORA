"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080B16] px-6">
      <div className="w-full max-w-md rounded-2xl border border-[#3B3238] bg-[#29232A] p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FF8A00]/15 text-[#FF8A00]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-white">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#B8B0A8]">
          {error.message || "An unexpected interface error occurred."}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF8A00] px-4 py-2.5 text-sm font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-[#4A3E44] bg-[#392F30] px-4 py-2.5 text-sm font-medium text-[#FFF5E8] transition hover:border-[#FF8A00]/50"
          >
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
