"use client";

import React from "react";
import { ProductDetailView } from "@/components/shared/ProductDetailView";

export default function BrandProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  return <ProductDetailView productId={id} backHref="/brand/products" mode="brand" />;
}
