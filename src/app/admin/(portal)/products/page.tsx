"use client";

import React from "react";
import { Package } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListLoadingState } from "@/components/ui/ListStates";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

export default function AdminProductsPage() {
  const { products, deleteProduct, isHydrated } = useSession();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
          CATALOG GOVERNANCE
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Platform Products
        </h1>
        <p className="mt-1 text-xs text-[#B8B0A8]">
          Moderate brand product listings and INR (₹) pricing across FITQORA.
        </p>
      </div>

      {!isHydrated ? (
        <ListLoadingState label="Loading platform products..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products listed yet."
          description="Products added in the Brand / Seller portal will appear here for catalog review."
        />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#3B3238] text-[11px] uppercase tracking-wider text-[#B8B0A8]">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Brand</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price (INR)</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B3238]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5 font-semibold text-white">{p.name}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{p.brandName}</td>
                  <td className="px-5 py-3.5 text-[#B8B0A8]">{p.category}</td>
                  <td className="px-5 py-3.5 font-semibold text-[#FF8A00]">
                    {formatINR(p.priceInr)}
                  </td>
                  <td className="px-5 py-3.5 text-white">{p.stock}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="text-xs font-medium text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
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
