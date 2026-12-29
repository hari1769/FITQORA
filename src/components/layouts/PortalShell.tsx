"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, LogOut, Menu, Search, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { buildBreadcrumbs, isNavItemActive } from "@/components/navigation/navHelpers";
import { PortalNavItem } from "@/components/navigation/portalNav";
import { useSession } from "@/context/SessionContext";

interface PortalShellProps {
  sectionLabel: string;
  roleTitle: string;
  navItems: PortalNavItem[];
  homeHref: string;
  showBag?: boolean;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
  children: React.ReactNode;
}

export function PortalShell({
  sectionLabel,
  roleTitle,
  navItems,
  homeHref,
  showBag = false,
  onSearchChange,
  searchPlaceholder = "Search anything...",
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, bagProductIds } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showNotifToast, setShowNotifToast] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const initials = currentUser?.firstName
    ? `${currentUser.firstName[0] ?? ""}${currentUser.lastName?.[0] ?? ""}`.toUpperCase()
    : "FQ";

  const handleLogout = async () => {
    const wasAdmin = currentUser?.role === "admin";
    setMobileOpen(false);
    await logout();
    router.push(wasAdmin ? "/admin/login" : "/login");
  };

  const handleSearch = (value: string) => {
    setSearchValue(value);
    onSearchChange?.(value);
  };

  const breadcrumbs = buildBreadcrumbs({
    pathname,
    homeHref,
    roleTitle,
    navItems,
  });

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label={`${roleTitle} navigation`} className="flex-1 space-y-1 px-3 py-4">
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B8B0A8]/70">
        {sectionLabel}
      </p>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(pathname, item.href, homeHref);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
              active
                ? "border border-[#FF8A00]/35 bg-[#FF8A00]/15 text-[#FF9D16]"
                : "border border-transparent text-[#B8B0A8] hover:bg-[#29232A] hover:text-[#FFF5E8]"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#FF8A00]" : "text-[#B8B0A8]/70"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#080B16] text-[#FFF5E8]">
      {/* Fixed Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#FFF5E8]/10 bg-[#101522] lg:flex">
        <div className="flex h-16 items-center border-b border-[#FFF5E8]/10 px-5">
          <BrandLogo href={homeHref} compact />
        </div>
        {renderNavLinks()}
        <div className="border-t border-[#FFF5E8]/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#B8B0A8] transition-colors hover:bg-[#29232A] hover:text-[#FFF5E8] cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-[#B8B0A8]/70" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="portal-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={`${roleTitle} navigation menu`}
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#080B16]/80"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-[#FFF5E8]/10 bg-[#101522]">
            <div className="flex h-16 items-center justify-between border-b border-[#FFF5E8]/10 px-5">
              <BrandLogo href={homeHref} compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-[#B8B0A8] hover:bg-[#29232A] hover:text-[#FFF5E8] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
            <div className="border-t border-[#FFF5E8]/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-[#B8B0A8] transition-colors hover:bg-[#29232A] hover:text-[#FFF5E8] cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-[#B8B0A8]/70" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#080B16]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[#FFF5E8]/10 bg-[#080B16]/95 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="portal-mobile-nav"
              className="shrink-0 rounded-lg border border-[#FFF5E8]/10 bg-[#29232A] p-2 text-[#FFF5E8] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="relative hidden w-full max-w-xs sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B8B0A8]" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="Search portal"
                className="w-full rounded-lg border border-[#FFF5E8]/10 bg-[#392F30]/80 py-2 pl-9 pr-3 text-xs text-[#FFF5E8] placeholder-[#B8B0A8]/70 outline-none transition-colors focus:border-[#FF8A00]"
              />
            </div>
          </div>

          <div className="relative flex min-w-0 items-center gap-2 sm:gap-3">
            {showBag && (
              <Link
                href="/trainee/products"
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FFF5E8]/10 bg-[#29232A] text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/50"
                title="Shopping bag"
              >
                <ShoppingBag className="h-4 w-4" />
                {bagProductIds.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF8A00] text-[10px] font-bold text-[#080B16]">
                    {bagProductIds.length}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setShowNotifToast((prev) => !prev)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FFF5E8]/10 bg-[#29232A] text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/50 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#FF8A00]" />
            </button>

            {showNotifToast && (
              <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-[#FFF5E8]/12 bg-[#29232A] p-3.5 shadow-2xl">
                <p className="text-xs font-semibold text-[#FFF5E8]">Notifications</p>
                <p className="mt-1 text-xs text-[#B8B0A8]">
                  No unread notifications in this session.
                </p>
              </div>
            )}

            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[#FFF5E8]/10 bg-[#101522] px-2 py-1.5 sm:px-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF8A00]/20 text-[11px] font-bold text-[#FF8A00]">
                {initials}
              </div>
              <div className="min-w-0 text-left">
                <p className="max-w-[96px] truncate text-xs font-semibold text-[#FFF5E8] sm:max-w-[130px]">
                  {currentUser?.fullName || "Session User"}
                </p>
                <p className="truncate text-[10px] text-[#B8B0A8]">{roleTitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Logout"
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#FFF5E8]/10 bg-[#29232A] px-2.5 text-xs font-medium text-[#B8B0A8] transition-colors hover:border-[#FF8A00]/50 hover:text-[#FFF5E8] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-5">
            {breadcrumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#B8B0A8]">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb.href}-${idx}`}>
                    {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-[#B8B0A8]/60" />}
                    {crumb.current ? (
                      <span aria-current="page" className="font-semibold text-[#FF9D16]">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="transition-colors hover:text-[#FFF5E8]"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
