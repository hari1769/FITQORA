"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Package, ShoppingBag, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSession } from "@/context/SessionContext";
import { formatINR } from "@/utils/currency";

interface ProductDetailViewProps {
  productId: string;
  backHref: string;
  mode: "trainee" | "brand";
}

export function ProductDetailView({ productId, backHref, mode }: ProductDetailViewProps) {
  const { products, addToBag, bagProductIds, placeOrder } = useSession();
  const [feedback, setFeedback] = useState<string | null>(null);

  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <div className="space-y-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF8A00] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to listings
        </Link>
        <EmptyState
          icon={Package}
          title="Product not found"
          description="No matching product exists in this browser session yet. Create a listing in the Brand portal to preview product details."
          action={
            <Link
              href={backHref}
              className="rounded-lg bg-[#FF8A00] px-4 py-2 text-xs font-semibold text-[#080B16]"
            >
              Return to products
            </Link>
          }
        />
      </div>
    );
  }

  const inBag = bagProductIds.includes(product.id);

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        PRODUCTS / PRODUCT DETAILS
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Product Image Surface */}
        <div className="flex min-h-[340px] items-center justify-center rounded-2xl border border-[#3B3238] bg-[#29232A] p-8 lg:col-span-6">
          <div className="flex h-56 w-40 flex-col items-center justify-center rounded-2xl border border-[#4A3E44] bg-[#101522] p-4 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF8A00]/15 text-[#FF8A00]">
              <Package className="h-6 w-6" />
            </div>
            <p className="mt-4 text-center text-xs font-bold text-white">{product.name}</p>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-[#FF8A00]">
              {product.category}
            </p>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between space-y-5 lg:col-span-6">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
              {product.brandName} • {product.category}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">{product.name}</h1>
            <p className="text-sm text-[#B8B0A8]">{product.subtitle}</p>

            <div className="flex items-center gap-2 text-xs text-[#FF9D16]">
              <Star className="h-4 w-4 fill-[#FF8A00] text-[#FF8A00]" />
              <span>
                {product.rating > 0 ? `${product.rating.toFixed(1)} (${product.reviewCount} reviews)` : "New listing • No reviews yet"}
              </span>
            </div>

            <p className="pt-1 text-3xl font-extrabold text-white">{formatINR(product.priceInr)}</p>

            <p className="text-xs leading-relaxed text-[#B8B0A8]">{product.description}</p>

            <div className="grid grid-cols-2 gap-4 border-y border-[#3B3238] py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
                  STOCK
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B8B0A8]">
                  SKU
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{product.sku}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {mode === "trainee" ? (
              <>
                <Button
                  fullWidth
                  size="lg"
                  onClick={() => {
                    addToBag(product.id);
                    setFeedback(`${product.name} added to your session bag.`);
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {inBag ? "In session bag" : "Add to bag"}
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    placeOrder(product.id, 1);
                    setFeedback(
                      `Preview order recorded for ${product.name} (${formatINR(product.priceInr)}). Payment requires backend checkout.`
                    );
                  }}
                >
                  Request preview order
                </Button>
              </>
            ) : (
              <Link
                href="/brand/products"
                className="flex w-full items-center justify-center rounded-xl bg-[#FF8A00] px-5 py-3 text-sm font-semibold text-[#080B16] hover:bg-[#FF9D16]"
              >
                Manage in listings
              </Link>
            )}

            <Link
              href={backHref}
              className="flex w-full items-center justify-center rounded-xl border border-[#4A3E44] bg-[#29232A] px-5 py-3 text-xs font-semibold text-[#FFF5E8] hover:border-[#FF8A00]/60"
            >
              Back to listings
            </Link>

            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-[#FF8A00]/40 bg-[#FF8A00]/10 px-3.5 py-2.5 text-xs text-[#FF9D16]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8A00]" />
                <span>{feedback}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Features Card */}
      <Card>
        <h2 className="text-sm font-bold text-white">Made for movement</h2>
        {product.highlights.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#B8B0A8]">
            {product.highlights.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="rounded-lg border border-[#3B3238] bg-[#101522] px-3 py-1.5"
              >
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#B8B0A8]">
            No product specifications added yet.
          </p>
        )}
      </Card>
    </div>
  );
}
