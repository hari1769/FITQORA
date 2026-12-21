"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Package, Search } from "lucide-react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSession } from "@/context/SessionContext";
import { productService } from "@/services/productService";
import { ProductCategory } from "@/types";
import { formatINR } from "@/utils/currency";

const CATEGORIES: (ProductCategory | "All")[] = ["All", "Gear", "Apparel", "Nutrition", "Recovery"];

export default function PublicProductsPage() {
  const { products, currentUser } = useSession();
  const [category, setCategory] = useState<ProductCategory | "All">("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => productService.filterProducts(products, category, query),
    [products, category, query]
  );

  const headerTarget = currentUser?.role && currentUser.role !== "admin"
    ? { prompt: "Back to portal", label: "Dashboard", href: `/${currentUser.role}/dashboard` }
    : { prompt: "Ready to join?", label: "Log in", href: "/login" };

  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader
        promptText={headerTarget.prompt}
        actionLabel={headerTarget.label}
        actionHref={headerTarget.href}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-6 py-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            FITQORA STOREFRONT
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Products &amp; listings
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Browse verified fitness essentials priced in Indian Rupees (₹).
          </p>
        </div>

        <Card className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  category === cat
                    ? "bg-[#FF8A00] font-semibold text-[#080B16]"
                    : "text-[#B8B0A8] hover:bg-[#392F30] hover:text-white"
                }`}
              >
                {cat === "All" ? "All products" : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B8B0A8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-lg border border-[#4A3E44] bg-[#392F30] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#B8B0A8] outline-none focus:border-[#FF8A00]"
            />
          </div>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products listed yet."
            description="No products exist yet. Register or sign in as a Brand / Seller to add listings in INR."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {filtered.map((product) => (
              <Card key={product.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex h-44 items-center justify-center rounded-xl border border-[#3B3238] bg-[#29232A]">
                    <Package className="h-10 w-10 text-[#FF8A00]" />
                  </div>
                  <h2 className="mt-4 text-sm font-bold text-white">{product.name}</h2>
                  <p className="mt-1 text-xs text-[#B8B0A8]">
                    {product.category} • {product.brandName}
                  </p>
                  <p className="mt-3 text-sm font-bold text-white">
                    {formatINR(product.priceInr)}
                  </p>
                </div>
                <Link
                  href={`/products/${product.id}`}
                  className="mt-4 flex w-full items-center justify-center rounded-lg border border-[#4A3E44] bg-[#29232A] py-2 text-xs font-semibold text-[#FFF5E8] hover:border-[#FF8A00]/60"
                >
                  View product
                </Link>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
