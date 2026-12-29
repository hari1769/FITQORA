"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function BrandOrdersPage() {
  const { orders, isHydrated } = useSession();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          ORDER MANAGEMENT
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Orders
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Review storefront orders and INR (₹) totals.
        </p>
      </div>

      {!isHydrated ? (
        <ListLoadingState label="Loading orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders received yet."
          description="Preview orders created by trainees during this session will appear here."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
              <tr>
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Buyer</th>
                <th className="px-5 py-3.5">Total (INR)</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B3238]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{o.id}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{o.productName}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{o.buyerName}</td>
                  <td className="px-5 py-3.5 font-semibold text-[#FF8A00]">
                    {formatINR(o.totalInr)}
                  </td>
                  <td className="px-5 py-3.5 capitalize text-white">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
