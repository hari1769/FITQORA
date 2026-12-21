"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { HeroVisual } from "@/components/common/HeroVisual";
import { PreviewNotice } from "@/components/common/PreviewNotice";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { validatePassword, validateRequired } from "@/utils/validation";

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useSession();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const uErr = validateRequired(username, "Username");
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      setErrors({ username: uErr ?? undefined, password: pErr ?? undefined });
      return;
    }

    setErrors({});
    setLoading(true);
    const res = await loginAdmin({ username, password, rememberMe });
    setLoading(false);

    if (!res.ok) {
      setServerError(res.error || "Unable to sign in.");
      return;
    }

    router.push("/admin/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16] lg:flex-row">
      {/* Left Visual Column (~43% width) */}
      <div className="relative hidden min-h-[420px] border-r border-[#FFF5E8]/10 lg:block lg:w-[43%]">
        <div className="absolute left-8 top-7 z-20">
          <BrandLogo href="/admin/login" subtitle="PLATFORM ADMINISTRATION" />
        </div>
        <HeroVisual
          eyebrow="FITQORA ADMIN"
          headline="A stronger platform starts here."
          subcopy="Secure access for administrators verifying trainers, brands, and platform health."
        />
      </div>

      {/* Right Form Column (~57% width) */}
      <div className="flex flex-1 flex-col justify-between bg-[#101522] px-6 py-8 sm:px-12 lg:w-[57%] lg:px-16">
        <div className="lg:hidden">
          <BrandLogo href="/admin/login" subtitle="PLATFORM ADMINISTRATION" />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF5E8]/15 bg-[#29232A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            <ShieldAlert className="h-3 w-3" />
            Restricted Portal
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#FFF5E8] sm:text-3xl">
            Admin Login
          </h1>
          <p className="mt-1.5 text-xs text-[#B8B0A8]">
            Sign in with your verified administrator credentials.
          </p>

          <div className="mt-5">
            <PreviewNotice message="Frontend demo access control: no default admin account is pre-seeded. Enter credentials to start a temporary administrative preview session." />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <InputField
              label="Username"
              placeholder="Enter admin username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={errors.username}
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

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#B8B0A8]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#FFF5E8]/20 bg-[#392F30] accent-[#FF8A00]"
              />
              Keep me signed in
            </label>

            {serverError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {serverError}
              </p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Secure login
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-[11px] text-[#B8B0A8]/60">
            Need support? Contact your FITQORA platform operations lead.
          </p>
        </div>

        <div className="h-2" />
      </div>
    </div>
  );
}
