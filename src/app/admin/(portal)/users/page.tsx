"use client";

import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { AdminCommunityUser, adminService } from "@/services/adminService";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminCommunityUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      const res = await adminService.getUsers();
      if (!active) return;
      if (!res.ok || !res.data) {
        setError(res.error || "Unable to load users.");
      } else {
        setUsers(res.data);
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          USER MANAGEMENT
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Community Users
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Inspect trainees, trainers, and brands registered on FITQORA.
        </p>
      </div>

      {loading ? (
        <Card className="p-6 text-xs text-[#B8B0A8]">Loading community users...</Card>
      ) : error ? (
        <Card className="border-rose-500/40 bg-rose-500/10 p-6 text-xs text-rose-300">
          {error}
        </Card>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users registered yet."
          description="Accounts created via registration will appear here."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B3238]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{u.name}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{u.email || "—"}</td>
                  <td className="px-5 py-3.5 capitalize text-[#FF9D16]">
                    {u.role ? u.role.toLowerCase() : "Unassigned"}
                  </td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">
                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
