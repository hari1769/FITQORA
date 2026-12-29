"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  AdminLoginEvent,
  AdminLoginsPagination,
  adminService,
} from "@/services/adminService";

const PAGE_LIMIT = 20;

export default function AdminLoginsPage() {
  const [logins, setLogins] = useState<AdminLoginEvent[]>([]);
  const [pagination, setPagination] = useState<AdminLoginsPagination>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      const res = await adminService.getLogins(page, PAGE_LIMIT);
      if (!active) return;
      if (!res.ok || !res.data) {
        setError(res.error || "Unable to load login log.");
      } else {
        setLogins(res.data.logins);
        setPagination(res.data.pagination);
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          AUDIT &amp; ACCESS
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Login Log
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Successful sign-ins recorded in PostgreSQL and mirrored to Google Sheets when configured.
        </p>
        <p className="mt-1.5 text-[11px] text-[#B8B0A8]/80">
          Privacy notice: The mirrored Google Sheet stores only event ID, name, email, role,
          sign-in method, and timestamp. Access is restricted to authorized FitQora administrators
          and the configured Google service account / Sheet editors.
        </p>
      </div>

      {loading ? (
        <Card className="p-6 text-xs text-[#B8B0A8]">Loading login events...</Card>
      ) : error ? (
        <Card className="border-rose-500/40 bg-rose-500/10 p-6 text-xs text-rose-300">
          {error}
        </Card>
      ) : logins.length === 0 ? (
        <EmptyState
          icon={History}
          title="No sign-in events recorded yet."
          description="Successful password and Google logins will appear here."
        />
      ) : (
        <div className="space-y-4">
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Sign-in Method</th>
                  <th className="px-5 py-3.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3B3238]">
                {logins.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {entry.name}
                    </td>
                    <td className="px-5 py-3.5 text-[#B8B0A8]">{entry.email}</td>
                    <td className="px-5 py-3.5 capitalize text-[#FF9D16]">
                      {entry.role ? entry.role.toLowerCase() : "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          entry.method === "GOOGLE"
                            ? "border-[#FF8A00]/40 bg-[#FF8A00]/15 text-[#FF9D16]"
                            : "border-[#FFF5E8]/15 bg-[#29232A] text-[#FFF5E8]"
                        }`}
                      >
                        {entry.method}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#B8B0A8]">
                      {new Date(entry.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#B8B0A8]">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPage((prev) => Math.min(pagination.totalPages, prev + 1))
                }
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
