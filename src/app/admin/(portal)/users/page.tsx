"use client";

import React from "react";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSession } from "@/context/SessionContext";

export default function AdminUsersPage() {
  const { registeredUsers } = useSession();
  const communityUsers = registeredUsers.filter((u) => u.role !== "admin");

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
          Inspect trainees, trainers, and brands created during the active session.
        </p>
      </div>

      {communityUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users registered yet."
          description="No pre-seeded accounts exist. Accounts created via registration will appear here."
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
              {communityUsers.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{u.fullName}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{u.email || "—"}</td>
                  <td className="px-5 py-3.5 capitalize text-[#FF9D16]">
                    {u.role || "Unassigned"}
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
