import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  Dumbbell,
  FileCheck2,
  History,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PublicRole } from "@/types";

export interface PortalNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefix?: string;
}

export const PUBLIC_PORTAL_NAV: Record<
  PublicRole,
  { sectionLabel: string; roleTitle: string; items: PortalNavItem[] }
> = {
  trainee: {
    sectionLabel: "TRAINEE",
    roleTitle: "Trainee",
    items: [
      { label: "Dashboard", href: "/trainee/dashboard", icon: LayoutDashboard },
      { label: "Workouts", href: "/trainee/workouts", icon: Dumbbell },
      { label: "Strength", href: "/trainee/workouts/strength", icon: Zap },
      { label: "Progress", href: "/trainee/progress", icon: TrendingUp },
      { label: "Trainers", href: "/trainee/trainers", icon: Users },
      { label: "Products", href: "/trainee/products", icon: ShoppingBag },
      { label: "Settings", href: "/trainee/settings", icon: Settings },
    ],
  },
  trainer: {
    sectionLabel: "TRAINER",
    roleTitle: "Trainer",
    items: [
      { label: "Dashboard", href: "/trainer/dashboard", icon: LayoutDashboard },
      { label: "Availability", href: "/trainer/availability", icon: CalendarDays },
      { label: "Training", href: "/trainer/training", icon: Dumbbell },
      { label: "Bookings", href: "/trainer/bookings", icon: ClipboardCheck },
      { label: "Credentials", href: "/trainer/credentials", icon: FileCheck2 },
      { label: "Settings", href: "/trainer/settings", icon: Settings },
    ],
  },
  brand: {
    sectionLabel: "BRAND",
    roleTitle: "Brand / Seller",
    items: [
      { label: "Dashboard", href: "/brand/dashboard", icon: LayoutDashboard },
      { label: "Products", href: "/brand/products", icon: Package },
      { label: "Orders", href: "/brand/orders", icon: ShoppingBag },
      { label: "Customers", href: "/brand/customers", icon: Users },
      { label: "Credentials", href: "/brand/credentials", icon: FileCheck2 },
      { label: "Settings", href: "/brand/settings", icon: Settings },
    ],
  },
};

export const ADMIN_PORTAL_NAV: {
  sectionLabel: string;
  roleTitle: string;
  items: PortalNavItem[];
} = {
  sectionLabel: "ADMINISTRATION",
  roleTitle: "Administrator",
  items: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Verification", href: "/admin/verifications", icon: ShieldCheck },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Login Log", href: "/admin/logins", icon: History },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
};
