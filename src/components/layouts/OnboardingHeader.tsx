import Link from "next/link";
import { BrandLogo } from "@/components/common/BrandLogo";

interface OnboardingHeaderProps {
  promptText?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function OnboardingHeader({
  promptText = "Already a member?",
  actionLabel = "Log in",
  actionHref = "/login",
}: OnboardingHeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-[#FFF5E8]/10 bg-[#080B16] px-6 sm:px-10">
      <BrandLogo href="/" />
      <div className="flex items-center gap-3">
        <span className="hidden text-xs text-[#B8B0A8] sm:inline">{promptText}</span>
        <Link
          href={actionHref}
          className="rounded-lg border border-[#FFF5E8]/15 bg-[#29232A] px-4 py-2 text-xs font-semibold text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
        >
          {actionLabel}
        </Link>
      </div>
    </header>
  );
}
