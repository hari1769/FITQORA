import { Info } from "lucide-react";

export function PreviewNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#FFF5E8]/10 bg-[#101522] px-3.5 py-2.5 text-xs text-[#B8B0A8]">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF8A00]" />
      <span>{message}</span>
    </div>
  );
}
