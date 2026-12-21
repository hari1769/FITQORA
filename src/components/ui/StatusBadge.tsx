import { VerificationStatus } from "@/types";

const STATUS_STYLE: Record<VerificationStatus, { label: string; classes: string }> = {
  pending: {
    label: "Pending",
    classes: "border-[#FF8A00]/40 bg-[#FF8A00]/15 text-[#FF9D16]",
  },
  in_review: {
    label: "In review",
    classes: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  verified: {
    label: "Verified",
    classes: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    classes: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
};

export function StatusBadge({ status }: { status: VerificationStatus }) {
  const cfg = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
