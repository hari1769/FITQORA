"use client";

import React from "react";
import { RoleGuard } from "@/components/common/RoleGuard";
import { PortalShell } from "@/components/layouts/PortalShell";
import { PUBLIC_PORTAL_NAV } from "@/components/navigation/portalNav";

export default function TraineeLayout({ children }: { children: React.ReactNode }) {
  const nav = PUBLIC_PORTAL_NAV.trainee;
  return (
    <RoleGuard allowedRole="trainee">
      <PortalShell
        sectionLabel={nav.sectionLabel}
        roleTitle={nav.roleTitle}
        navItems={nav.items}
        homeHref="/trainee/dashboard"
        showBag
        searchPlaceholder="Search workouts, trainers, or gear..."
      >
        {children}
      </PortalShell>
    </RoleGuard>
  );
}
