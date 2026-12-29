"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { HeroVisual } from "@/components/common/HeroVisual";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { getApiBaseUrl } from "@/services/apiClient";
import { validateEmail, validatePassword, validateRequired } from "@/utils/validation";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = () => {
    setServerError(null);
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      setServerError(
        "API URL is not configured. Set NEXT_PUBLIC_API_URL in your environment."
      );
      return;
    }
    window.location.assign(`${baseUrl}/api/v1/auth/google`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(fullName, "Full name");
    const emailErr = validateEmail(email);
    const pwErr = validatePassword(password);

    if (nameErr) nextErrors.fullName = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (pwErr) nextErrors.password = pwErr;
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!acceptedTerms) {
      nextErrors.terms = "Please agree to the Terms of Service and Privacy Policy.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const res = await register({ fullName, email, password });
    setLoading(false);

    if (!res.ok) {
      setServerError(res.error || "Unable to create account.");
      return;
    }

    router.push("/role-selection");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16] lg:flex-row">
      {/* Left Visual Column (~43% width on desktop matching Figma Reference) */}
      <div className="relative hidden min-h-[420px] border-r border-[#FFF5E8]/10 lg:block lg:w-[43%]">
        <div className="absolute left-8 top-7 z-20">
          <BrandLogo href="/" subtitle="TRANSFORM YOUR FITNESS" />
        </div>
        <HeroVisual
          eyebrow="START STRONG"
          headline="Make progress personal."
          subcopy="Create your account and discover a better way to train, track and transform."
        />
      </div>

      {/* Right Form Column (~57% width on desktop) */}
      <div className="flex flex-1 flex-col justify-between bg-[#101522] px-6 py-8 sm:px-12 lg:w-[57%] lg:px-16">
        <div className="lg:hidden">
          <BrandLogo href="/" subtitle="TRANSFORM YOUR FITNESS" />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF5E8] sm:text-3xl">
            Create Account
          </h1>
          <p className="mt-1.5 text-xs text-[#B8B0A8]">
            Join the community building stronger habits every day.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <InputField
              label="Full name"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              autoComplete="name"
            />

            <InputField
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="new-password"
            />

            <InputField
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#B8B0A8]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#FFF5E8]/20 bg-[#392F30] accent-[#FF8A00]"
                />
                I agree to the Terms of Service and Privacy Policy
              </label>
              {errors.terms && <p className="mt-1 text-xs text-rose-400">{errors.terms}</p>}
            </div>

            {serverError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {serverError}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Create account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[#B8B0A8]/70">
            <div className="h-px flex-1 bg-[#FFF5E8]/10" />
            <span>or continue with</span>
            <div className="h-px flex-1 bg-[#FFF5E8]/10" />
          </div>

          <Button
            type="button"
            variant="light"
            fullWidth
            size="lg"
            onClick={handleGoogleSignIn}
          >
            <span className="font-bold text-[#080B16]">G</span>
            Continue with Google
          </Button>

          <div className="mt-6 flex items-center justify-center gap-3 text-xs text-[#B8B0A8]">
            <span>Already have an account?</span>
            <Link
              href="/login"
              className="rounded-lg border border-[#FFF5E8]/15 bg-[#29232A] px-4 py-1.5 font-semibold text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
            >
              Log in
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#B8B0A8]/60">
          Temporary frontend preview session — ready for REST API integration.
        </p>
      </div>
    </div>
  );
}
