"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { Card } from "@/components/ui/Card";
import { useSession } from "@/context/SessionContext";

export default function VerificationSuccessPage() {
  const { currentUser } = useSession();
  const isBrand = currentUser?.role === "brand";

  const primaryHref = isBrand ? "/brand/dashboard" : "/trainer/dashboard";
  const primaryLabel = isBrand ? "Brand dashboard" : "Trainer dashboard";
  const secondaryHref = isBrand ? "/brand/products" : "/trainer/availability";
  const secondaryLabel = isBrand ? "Manage products" : "Set availability";

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Return to workspace" actionLabel="Dashboard" actionHref={primaryHref} />

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <Card className="w-full max-w-md space-y-6 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF8A00] text-[#080B16] shadow-[0_0_30px_rgba(255,122,24,0.35)]">
            <Check className="h-7 w-7 stroke-[3]" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Verification Successful
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#B8B0A8]">
              Your documents have been submitted to the temporary session review queue. Continue to
              your portal to configure your workspace.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              href={primaryHref}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF8A00] px-5 py-3 text-sm font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={secondaryHref}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#4A3E44] bg-[#29232A] px-5 py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
            >
              {secondaryLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="flex w-full items-center justify-center rounded-xl border border-transparent bg-[#101522] px-5 py-2.5 text-xs font-medium text-[#B8B0A8] transition hover:text-white"
            >
              Back to home
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
