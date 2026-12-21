"use client";

import React from "react";
import { RoleGuard } from "@/components/common/RoleGuard";
import { PortalShell } from "@/components/layouts/PortalShell";
import { ADMIN_PORTAL_NAV } from "@/components/navigation/portalNav";

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRole="admin">
      <PortalShell
        sectionLabel={ADMIN_PORTAL_NAV.sectionLabel}
        roleTitle={ADMIN_PORTAL_NAV.roleTitle}
        navItems={ADMIN_PORTAL_NAV.items}
        homeHref="/admin/dashboard"
        searchPlaceholder="Search applications, users, or listings..."
      >
        {children}
      </PortalShell>
    </RoleGuard>
  );
}
