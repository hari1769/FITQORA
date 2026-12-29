"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, FileText, Search, ShieldCheck, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/context/SessionContext";
import { VerificationStatus } from "@/types";

const FILTER_TABS: { id: "all" | VerificationStatus; label: string }[] = [
  { id: "all", label: "All applications" },
  { id: "pending", label: "Pending" },
  { id: "in_review", label: "In review" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
];

export default function AdminVerificationsPage() {
  const { verificationRequests, reviewVerification, isHydrated } = useSession();
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return verificationRequests.filter((req) => {
      const matchStatus = statusFilter === "all" || req.status === statusFilter;
      const matchQuery =
        !q ||
        req.applicantName.toLowerCase().includes(q) ||
        req.detail.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [verificationRequests, statusFilter, query]);

  const pendingCount = verificationRequests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            VERIFICATIONS
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Trainer &amp; Brand Verification
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Review submitted applications before approving community access.
          </p>
        </div>
        <Link
          href="/admin/dashboard"
          className="rounded-lg border border-[#4A3E44] bg-[#29232A] px-4 py-2 text-xs font-semibold text-[#FFF5E8] hover:border-[#FF8A00]/60"
        >
          Dashboard
        </Link>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#FF8A00] font-semibold text-[#080B16]"
                  : "text-[#B8B0A8] hover:bg-[#392F30] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B8B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search applicants..."
              className="rounded-lg border border-[#4A3E44] bg-[#392F30] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B0A8] outline-none focus:border-[#FF8A00]"
            />
          </div>
          <span className="text-xs font-semibold text-[#FF8A00]">{pendingCount} pending</span>
        </div>
      </Card>

      {!isHydrated ? (
        <ListLoadingState label="Loading verification requests..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No verification requests."
          description="No trainer or brand applications match this filter yet. Submissions from Trainer or Brand onboarding appear here."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
              <tr>
                <th className="px-5 py-3.5">Applicant</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5">Documents</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B3238]">
              {filtered.map((req) => (
                <React.Fragment key={req.id}>
                  <tr>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{req.applicantName}</p>
                      <p className="text-[11px] text-[#B8B0A8]">{req.detail}</p>
                    </td>
                    <td className="px-5 py-4 text-[#FFF5E8]">
                      {req.role === "trainer" ? "Trainer" : "Brand / Seller"}
                    </td>
                    <td className="px-5 py-4 text-[#B8B0A8]">
                      {new Date(req.submittedAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-5 py-4 text-[#FFF5E8]">
                      {req.documentsCount} file(s)
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setExpandedId((prev) => (prev === req.id ? null : req.id))
                        }
                      >
                        {expandedId === req.id ? "Hide" : "Review"}
                      </Button>
                    </td>
                  </tr>

                  {expandedId === req.id && (
                    <tr className="bg-[#101522]">
                      <td colSpan={6} className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF8A00]">
                              Submitted Credentials ({req.email})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {req.documents.map((doc) => (
                                <span
                                  key={doc.id}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B3238] bg-[#29232A] px-2.5 py-1 text-[11px] text-white"
                                >
                                  <FileText className="h-3 w-3 text-[#FF8A00]" />
                                  {doc.name}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => reviewVerification(req.id, "in_review")}
                            >
                              Mark in review
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => reviewVerification(req.id, "rejected")}
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => reviewVerification(req.id, "verified")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
