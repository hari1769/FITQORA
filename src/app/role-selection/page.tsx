"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Award, Store, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/SessionContext";
import { PublicRole } from "@/types";

interface RoleCardOption {
  id: PublicRole;
  title: string;
  description: string;
  icon: LucideIcon;
  ctaLabel: string;
}

const PUBLIC_ROLE_OPTIONS: RoleCardOption[] = [
  {
    id: "trainee",
    title: "Trainee / User",
    description: "Track habits and crush your fitness goals.",
    icon: User,
    ctaLabel: "Continue as Trainee",
  },
  {
    id: "trainer",
    title: "Trainer",
    description: "Coach trainees and grow your fitness business.",
    icon: Award,
    ctaLabel: "Continue as Trainer",
  },
  {
    id: "brand",
    title: "Brand / Seller",
    description: "Showcase gear and reach a motivated community.",
    icon: Store,
    ctaLabel: "Continue as Brand / Seller",
  },
];

export default function RoleSelectionPage() {
  const router = useRouter();
  const { currentUser, isHydrated, selectRole } = useSession();
  const [selected, setSelected] = useState<PublicRole>("trainee");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    if (currentUser.role && !submittingRef.current) {
      router.replace(`/${currentUser.role}/dashboard`);
    }
  }, [currentUser, isHydrated, router]);

  const activeOption =
    PUBLIC_ROLE_OPTIONS.find((item) => item.id === selected) ?? PUBLIC_ROLE_OPTIONS[0];

  const handleContinue = async () => {
    setError(null);
    setLoading(true);
    submittingRef.current = true;
    const res = await selectRole(selected);
    setLoading(false);

    if (!res.ok) {
      submittingRef.current = false;
      setError(res.error || "Unable to continue.");
      return;
    }

    if (selected === "trainee") {
      router.push("/trainee/dashboard");
    } else if (selected === "trainer") {
      router.push("/trainer/register");
    } else {
      router.push("/brand/register");
    }
  };

  if (!isHydrated || !currentUser || (currentUser.role && !submittingRef.current)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B16] p-6">
        <div className="w-full max-w-sm rounded-2xl border border-[#3B3238] bg-[#29232A] p-6 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#4A3E44] border-t-[#FF8A00]" />
          <p className="mt-3 text-xs font-medium text-[#B8B0A8]">
            Verifying portal session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader
        promptText="Already a member?"
        actionLabel="Log in"
        actionHref="/login"
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF8A00]">
          PERSONALISE YOUR EXPERIENCE
        </p>
        <h1 className="mt-2 text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Select Your Role
        </h1>
        <p className="mt-2 text-center text-xs text-[#B8B0A8] sm:text-sm">
          Choose how you want to participate in FITQORA
        </p>

        {/* Three public role cards matching Figma card styling — Admin is never shown here */}
        <div className="mt-8 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          {PUBLIC_ROLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selected === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setSelected(option.id)}
                className={`flex flex-col justify-between rounded-2xl border p-6 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#FF8A00] bg-[#29232A] shadow-[0_0_28px_rgba(255,138,0,0.16)]"
                    : "border-[#3B3238] bg-[#101522] hover:border-[#5A4B53]"
                }`}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isSelected
                          ? "border-[#FF8A00]/60 bg-[#FF8A00]/15 text-[#FF8A00]"
                          : "border-[#4A3E44] bg-[#392F30] text-[#B8B0A8]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">{option.title}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8B0A8]">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2 text-xs font-medium">
                  <span
                    className={`h-2.5 w-2.5 rounded-full border ${
                      isSelected
                        ? "border-[#FF8A00] bg-[#FF8A00]"
                        : "border-[#5d4d40] bg-transparent"
                    }`}
                  />
                  <span className={isSelected ? "text-[#FF8A00]" : "text-[#B8B0A8]"}>
                    {isSelected ? "Selected" : "Select role"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {error && <p className="mt-4 text-xs text-rose-400">{error}</p>}

        <div className="mt-8 w-full max-w-xs">
          <Button fullWidth size="lg" loading={loading} onClick={handleContinue}>
            {activeOption.ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="mt-3 text-center text-[11px] text-[#B8B0A8]">
            You can switch or update your workspace anytime in settings.
          </p>
        </div>
      </main>
    </div>
  );
}
