"use client";

import React from "react";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function BrandCustomersPage() {
  const { orders, isHydrated } = useSession();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          COMMUNITY BUYERS
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Customers
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Customer activity from your FITQORA storefront in INR (₹).
        </p>
      </div>

      {!isHydrated ? (
        <ListLoadingState label="Loading customers..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No transactions available."
          description="Buyers appear once orders are recorded during your session."
        />
      ) : (
        <Card className="divide-y divide-[#3B3238]">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between py-3 text-xs">
              <div>
                <p className="font-semibold text-white">{o.buyerName}</p>
                <p className="text-[#B8B0A8]">
                  {o.productName} • Qty {o.quantity}
                </p>
              </div>
              <span className="font-semibold text-[#FF8A00]">{formatINR(o.totalInr)}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
