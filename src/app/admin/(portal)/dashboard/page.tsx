"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/context/SessionContext";
import { adminService, BackendAdminOverview } from "@/services/adminService";

export default function AdminDashboardPage() {
  const { verificationRequests, products, loggedWorkouts } = useSession();
  const [dbOverview, setDbOverview] = useState<BackendAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      const res = await adminService.getOverview();
      if (!active) return;
      if (!res.ok || !res.data) {
        setError(res.error || "Unable to load admin metrics.");
      } else {
        setDbOverview(res.data);
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const totalUsers = dbOverview?.totalUsers ?? 0;
  const activeTrainers = dbOverview?.activeTrainers ?? 0;
  const activeBrands = dbOverview?.activeBrands ?? 0;
  const pendingReviews = dbOverview?.pendingReviews ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            ADMIN OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Monitor the FITQORA community and keep verification requests moving smoothly.
          </p>
        </div>
        <Link
          href="/admin/verifications"
          className="rounded-lg bg-[#FF8A00] px-4 py-2.5 text-xs font-semibold text-[#080B16] transition hover:bg-[#FF9D16]"
        >
          Review applications
        </Link>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </p>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={loading ? "..." : totalUsers}
          hint="Registered accounts"
        />
        <StatCard
          label="Active trainers"
          value={loading ? "..." : activeTrainers}
          hint="Verified coaches"
        />
        <StatCard
          label="Active brands"
          value={loading ? "..." : activeBrands}
          hint="Verified sellers"
        />
        <StatCard
          label="Pending review"
          value={loading ? "..." : pendingReviews}
          hint="Applications awaiting action"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="flex flex-col justify-between lg:col-span-8">
          <div>
            <h2 className="text-base font-bold text-white">Verification queue</h2>
            <p className="mt-0.5 text-xs text-[#B8B0A8]">
              Recent applications needing a decision
            </p>

            {verificationRequests.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={ShieldCheck}
                  title="No verification requests."
                  description="Trainer and Brand credential submissions made in this session will appear here for review."
                  compact
                />
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#3B3238]">
                {verificationRequests.slice(0, 5).map((req) => (
                  <div key={req.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <p className="font-semibold text-white">{req.applicantName}</p>
                      <p className="text-[#B8B0A8]">
                        {req.role === "trainer" ? "Trainer" : "Brand / Seller"} • {req.detail}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/admin/verifications"
            className="mt-5 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2.5 text-xs font-semibold text-[#FFF5E8] transition hover:border-[#FF8A00]/60"
          >
            Review applications
          </Link>
        </Card>

        <Card className="lg:col-span-4">
          <h2 className="text-base font-bold text-white">Platform health</h2>
          <p className="mt-0.5 text-xs text-[#B8B0A8]">Live platform snapshot</p>

          <div className="mt-5 divide-y divide-[#3B3238] text-xs">
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8B0A8]">Registered users</span>
              <span className="font-bold text-white">{loading ? "..." : totalUsers}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8B0A8]">Workouts logged</span>
              <span className="font-bold text-white">{loggedWorkouts.length}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8B0A8]">Listed products</span>
              <span className="font-bold text-white">{products.length}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8B0A8]">Pending reviews</span>
              <span className="font-bold text-[#FF8A00]">
                {loading ? "..." : pendingReviews}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
