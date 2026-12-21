"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";

export default function SettingsRedirectPage() {
  const { currentUser, isHydrated } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace("/login");
    } else if (currentUser.role) {
      router.replace(`/${currentUser.role}/settings`);
    } else {
      router.replace("/role-selection");
    }
  }, [currentUser, isHydrated, router]);

  return null;
}
