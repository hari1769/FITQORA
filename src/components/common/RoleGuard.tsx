"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types";
import { useSession } from "@/context/SessionContext";

interface RoleGuardProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { currentUser, isHydrated } = useSession();
  const router = useRouter();

  const isAuthorized = Boolean(currentUser && currentUser.role === allowedRole);

  useEffect(() => {
    if (!isHydrated) return;
    if (allowedRole === "admin") {
      if (!currentUser || currentUser.role !== "admin") {
        router.replace("/admin/login");
      }
      return;
    }

    if (!currentUser) {
      router.replace("/login");
      return;
    }

    if (!currentUser.role) {
      router.replace("/role-selection");
      return;
    }

    if (currentUser.role !== allowedRole) {
      if (currentUser.role === "admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace(`/${currentUser.role}/dashboard`);
      }
    }
  }, [allowedRole, currentUser, isHydrated, router]);

  if (!isHydrated || !isAuthorized) {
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

  return <>{children}</>;
}
