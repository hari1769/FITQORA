"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Award, CalendarCheck2, Users } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { PreviewNotice } from "@/components/common/PreviewNotice";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { validateEmail, validatePhone, validateRequired } from "@/utils/validation";

export default function TrainerRegisterPage() {
  const router = useRouter();
  const { currentUser, registerTrainerProfile } = useSession();

  const [fullName, setFullName] = useState(currentUser?.fullName ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [specialization, setSpecialization] = useState("");
  const [hourlyRateInr, setHourlyRateInr] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nErr = validateRequired(fullName, "Full name");
    const eErr = validateEmail(email);
    const pErr = validatePhone(phone);
    const sErr = validateRequired(specialization, "Specialization");

    if (nErr) nextErrors.fullName = nErr;
    if (eErr) nextErrors.email = eErr;
    if (pErr) nextErrors.phone = pErr;
    if (sErr) nextErrors.specialization = sErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const res = await registerTrainerProfile({
      fullName,
      email,
      phone,
      specialization,
      hourlyRateInr: Number(hourlyRateInr) > 0 ? Number(hourlyRateInr) : 0,
    });
    setLoading(false);

    if (res.ok) {
      router.push("/credential-upload");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Already on FITQORA?" actionLabel="Log in" actionHref="/login" />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF8A00]">
            TRAINER ONBOARDING
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-white">
            Trainer Registration
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Share your expertise and join certified fitness coaches on FITQORA.
          </p>
        </div>

        <div className="mt-5">
          <PreviewNotice message="Trainer details are held in temporary browser state for verification preview. No permanent registration occurs without a backend." />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <h2 className="text-base font-bold text-white">Tell us about yourself</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">
              We&apos;ll use this to create your coaching profile.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <InputField
                label="Full name"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={errors.fullName}
              />
              <InputField
                label="Business email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <InputField
                label="Phone number"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
              />
              <InputField
                label="Specialization"
                placeholder="e.g., Strength & Conditioning"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                error={errors.specialization}
              />
              <InputField
                label="Session rate in INR (₹) — optional"
                type="number"
                min="0"
                placeholder="e.g., 1500"
                value={hourlyRateInr}
                onChange={(e) => setHourlyRateInr(e.target.value)}
              />

              <Button type="submit" fullWidth size="lg" loading={loading}>
                Continue to credentials
                <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="text-[11px] text-[#B8B0A8]">
                You can update your profile and INR session rates anytime in settings.
              </p>
            </form>
          </Card>

          <Card className="h-fit space-y-5 lg:col-span-5">
            <div>
              <h2 className="text-base font-bold text-white">Grow with us</h2>
              <p className="mt-0.5 text-xs text-[#B8B0A8]">
                A platform designed to help your coaching practice thrive.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Reach more people</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Connect with motivated trainees looking for guided coaching.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Build your business</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Manage sessions, training programs, and INR payouts in one workspace.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00]/15 text-[#FF8A00]">
                  <CalendarCheck2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Get bookings</p>
                  <p className="mt-0.5 text-xs text-[#B8B0A8]">
                    Set your weekly availability and receive direct client requests.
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
