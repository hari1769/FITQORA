"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/common/BrandLogo";
import { HeroVisual } from "@/components/common/HeroVisual";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { getApiBaseUrl } from "@/services/apiClient";
import { validateEmail, validatePassword } from "@/utils/validation";

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  admin_password_required:
    "Administrator accounts must sign in with email and password.",
  google_email_unverified:
    "Your Google account email must be verified before signing in.",
  google_account_conflict:
    "This email is already linked to a different Google account.",
  google_auth_failed:
    "Google sign-in could not be completed. Please try again.",
  google_not_configured:
    "Google sign-in is not configured on the server yet.",
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useSession();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorCode = params.get("error");
    if (errorCode) {
      setStatusMessage(
        GOOGLE_ERROR_MESSAGES[errorCode] ??
          "Google sign-in could not be completed. Please try again."
      );
    }
  }, []);

  const handleGoogleSignIn = () => {
    setStatusMessage(null);
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      setStatusMessage(
        "API URL is not configured. Set NEXT_PUBLIC_API_URL in your environment."
      );
      return;
    }
    window.location.assign(`${baseUrl}/api/v1/auth/google`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const idErr = validateEmail(identifier);
    const pwErr = validatePassword(password);

    if (idErr || pwErr) {
      setErrors({ identifier: idErr ?? undefined, password: pwErr ?? undefined });
      return;
    }

    setErrors({});
    setLoading(true);
    const res = await login({ identifier, password, rememberMe });
    setLoading(false);

    if (!res.ok) {
      setStatusMessage(res.error || "Unable to sign in.");
      return;
    }

    if (res.user?.role) {
      router.push(`/${res.user.role}/dashboard`);
    } else {
      router.push("/role-selection");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16] lg:flex-row">
      {/* Left Hero Column (~43% width on desktop matching Figma Reference) */}
      <div className="relative hidden min-h-[420px] border-r border-[#FFF5E8]/10 lg:block lg:w-[43%]">
        <div className="absolute left-8 top-7 z-20">
          <BrandLogo href="/" subtitle="TRANSFORM YOUR FITNESS" />
        </div>
        <HeroVisual eyebrow="START STRONG" headline="Make progress personal." />
      </div>

      {/* Right Form Column (~57% width on desktop) */}
      <div className="flex flex-1 flex-col justify-between bg-[#101522] px-6 py-8 sm:px-12 lg:w-[57%] lg:px-16">
        <div className="lg:hidden">
          <BrandLogo href="/" subtitle="TRANSFORM YOUR FITNESS" />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#FFF5E8] sm:text-3xl">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-xs text-[#B8B0A8]">
            Log in to continue your fitness journey.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <InputField
              label="Email"
              placeholder="Enter your email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              error={errors.identifier}
              autoComplete="username"
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#B8B0A8]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#FFF5E8]/20 bg-[#392F30] accent-[#FF8A00]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() =>
                  setStatusMessage(
                    "Password recovery emails will be enabled once a backend authentication API is connected."
                  )
                }
                className="font-medium text-[#FF8A00] hover:text-[#FF9D16] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {statusMessage && (
              <p className="rounded-lg border border-[#FF8A00]/35 bg-[#29232A] px-3 py-2 text-xs text-[#FF9D16]">
                {statusMessage}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              LOGIN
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
            <span>New to FITQORA?</span>
            <Link
              href="/register"
              className="rounded-lg border border-[#FFF5E8]/15 bg-[#29232A] px-4 py-1.5 font-semibold text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:bg-[#392F30]"
            >
              Sign Up
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#B8B0A8]/60">
          By continuing, you agree to our Terms of Service and Privacy Policy. (Temporary browser session)
        </p>
      </div>
    </div>
  );
}
