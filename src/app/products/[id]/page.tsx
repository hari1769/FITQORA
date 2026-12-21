"use client";

import React from "react";
import { OnboardingHeader } from "@/components/layouts/OnboardingHeader";
import { ProductDetailView } from "@/components/shared/ProductDetailView";

export default function PublicProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  return (
    <div className="flex min-h-screen flex-col bg-[#080B16]">
      <OnboardingHeader promptText="Browse storefront" actionLabel="Products" actionHref="/products" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <ProductDetailView productId={id} backHref="/products" mode="trainee" />
      </main>
    </div>
  );
}
