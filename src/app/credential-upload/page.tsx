"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CredentialUploadView } from "@/components/shared/CredentialUploadView";
import { useSession } from "@/context/SessionContext";

export default function CredentialUploadPage() {
  const { currentUser, isHydrated } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace("/login");
    } else if (currentUser.role !== "trainer" && currentUser.role !== "brand") {
      router.replace("/role-selection");
    }
  }, [currentUser, isHydrated, router]);

  if (!isHydrated || !currentUser || (currentUser.role !== "trainer" && currentUser.role !== "brand")) {
    return null;
  }

  return <CredentialUploadView role={currentUser.role} />;
}
