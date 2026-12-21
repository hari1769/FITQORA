"use client";

import React from "react";
import Link from "next/link";
import { BarChart3, ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/context/SessionContext";
import { brandService } from "@/services/brandService";
import { formatINR } from "@/utils/currency";

export default function BrandDashboardPage() {
  const { currentBrandProfile, products, orders } = useSession();
  const metrics = brandService.computeBrandMetrics(products, orders);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            BRAND OVERVIEW
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Your business at a glance
            </h1>
            {currentBrandProfile && (
              <StatusBadge status={currentBrandProfile.verificationStatus} />
            )}
          </div>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            A clear snapshot of your listings, orders, and INR (₹) revenue.
          </p>
        </div>
        <Link
          href="/brand/products"
          className="rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
        >
          Manage products
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatINR(metrics.totalRevenueInr)}
          hint="INR (₹) settled"
        />
        <StatCard label="Orders" value={metrics.ordersCount} hint="Session orders" />
        <StatCard label="Product views" value={metrics.productViews} hint="Storefront views" />
        <StatCard
          label="Active listings"
          value={metrics.activeListings}
          hint="Published products"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <h2 className="text-base font-bold text-white">Sales performance</h2>
          <p className="mt-0.5 text-xs text-[#B8B0A8]">Monthly revenue breakdown in INR (₹)</p>
          <div className="mt-5">
            {orders.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="No transactions available."
                description="Sales performance bars will populate automatically once orders are placed in this session."
                compact
              />
            ) : (
              <div className="space-y-3 pt-2">
                {orders.slice(0, 6).map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl border border-[#3B3238] bg-[#101522] px-4 py-2.5 text-xs"
                  >
                    <span className="font-medium text-white">{o.productName}</span>
                    <span className="font-bold text-[#FF8A00]">{formatINR(o.totalInr)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-white">Recent orders</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">Latest customer activity</p>
            <div className="mt-5">
              {orders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders received yet."
                  description="Add products to your storefront to begin receiving preview orders."
                  compact
                />
              ) : (
                <div className="divide-y divide-[#3B3238]">
                  {orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-xs font-semibold text-white">{o.id}</p>
                        <p className="text-[11px] text-[#B8B0A8]">
                          {o.productName} • Qty {o.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#FF8A00]">
                        {formatINR(o.totalInr)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Link
            href="/brand/products"
            className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
          >
            Manage products
          </Link>
        </Card>
      </div>
    </div>
  );
}
