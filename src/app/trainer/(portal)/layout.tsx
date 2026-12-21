"use client";

import React from "react";
import { RoleGuard } from "@/components/common/RoleGuard";
import { PortalShell } from "@/components/layouts/PortalShell";
import { PUBLIC_PORTAL_NAV } from "@/components/navigation/portalNav";

export default function TrainerPortalLayout({ children }: { children: React.ReactNode }) {
  const nav = PUBLIC_PORTAL_NAV.trainer;
  return (
    <RoleGuard allowedRole="trainer">
      <PortalShell
        sectionLabel={nav.sectionLabel}
        roleTitle={nav.roleTitle}
        navItems={nav.items}
        homeHref="/trainer/dashboard"
        searchPlaceholder="Search bookings, sessions, or clients..."
      >
        {children}
      </PortalShell>
    </RoleGuard>
  );
}
