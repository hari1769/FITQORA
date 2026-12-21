"use client";

import React from "react";
import { RoleGuard } from "@/components/common/RoleGuard";
import { PortalShell } from "@/components/layouts/PortalShell";
import { PUBLIC_PORTAL_NAV } from "@/components/navigation/portalNav";

export default function BrandPortalLayout({ children }: { children: React.ReactNode }) {
  const nav = PUBLIC_PORTAL_NAV.brand;
  return (
    <RoleGuard allowedRole="brand">
      <PortalShell
        sectionLabel={nav.sectionLabel}
        roleTitle={nav.roleTitle}
        navItems={nav.items}
        homeHref="/brand/dashboard"
        searchPlaceholder="Search products, SKUs, or orders..."
      >
        {children}
      </PortalShell>
    </RoleGuard>
  );
}
