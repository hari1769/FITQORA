import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#FFF5E8]/10 bg-[#29232A] p-4 transition-colors hover:border-[#FF8A00]/35 sm:p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-[#FFF5E8]">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-[#FF8A00]">{hint}</p>
    </div>
  );
}
