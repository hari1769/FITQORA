"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BarChart3, ShieldCheck, Store } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { PreviewNotice } from "@/components/common/PreviewNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { validateEmail, validatePhone, validateRequired } from "@/utils/validation";

export default function BrandRegisterPage() {
  const router = useRouter();
  const { currentUser, registerBrandProfile } = useSession();

  const [businessName, setBusinessName] = useState("");
  const [businessEmail, setBusinessEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [category, setCategory] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const bErr = validateRequired(businessName, "Business / Brand name");
    const eErr = validateEmail(businessEmail);
    const pErr = validatePhone(phone);
    const cErr = validateRequired(category, "Business category");

    if (bErr) nextErrors.businessName = bErr;
    if (eErr) nextErrors.businessEmail = eErr;
    if (pErr) nextErrors.phone = pErr;
    if (cErr) nextErrors.category = cErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const res = await registerBrandProfile({
      businessName,
      businessEmail,
      phone,
      category,
    });
    setLoading(false);

    if (res.ok) {
      router.push("/credential-upload");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Already a partner?" actionLabel="Log in" actionHref="/login" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF8A00]">
            PARTNER ONBOARDING
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-white">
            Brand / Seller Registration
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Bring your products to the FITQORA fitness community in India (INR ₹).
          </p>
        </div>

        <div className="mt-5">
          <PreviewNotice message="Brand onboarding saves temporarily in browser state for preview. Permanent seller activation requires a connected backend." />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <h2 className="text-base font-bold text-white">Tell us about your brand</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">
              We&apos;ll use this to set up your seller storefront.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <InputField
                label="Business / Brand name"
                placeholder="Your company or brand name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                error={errors.businessName}
              />
              <InputField
                label="Business email"
                type="email"
                placeholder="you@brand.in"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                error={errors.businessEmail}
              />
              <InputField
                label="Phone number"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
              />
              <InputField
                label="Business category"
                placeholder="e.g., Fitness Gear, Apparel, Nutrition"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                error={errors.category}
              />

              <Button type="submit" fullWidth size="lg" loading={loading}>
                Continue to credentials
                <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="text-[11px] text-[#B8B0A8]">
                You can configure GST details and storefront settings later in your Brand portal.
              </p>
            </form>
          </Card>

          <Card className="h-fit space-y-5 lg:col-span-5">
            <div>
              <h2 className="text-base font-bold text-white">Grow with us</h2>
              <p className="mt-0.5 text-xs text-[#B8B0A8]">
                A platform designed to help fitness brands scale.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <Store className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Reach more people</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Showcase gear directly to active FITQORA trainees and trainers.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Build your business</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Manage listings, stock, and INR revenue from one seller hub.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Earn trust</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Verified brand badges help buyers purchase with confidence.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
