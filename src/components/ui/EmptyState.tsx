import React from "react";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[#FFF5E8]/15 bg-[#101522]/70 text-center ${
        compact ? "px-4 py-6" : "px-6 py-10"
      }`}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FF8A00]/15 text-[#FF8A00]">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-[#FFF5E8]">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#B8B0A8]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
