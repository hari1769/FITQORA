"use client";

import React from "react";
import { ProductDetailView } from "@/components/shared/ProductDetailView";

export default function TraineeProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  return <ProductDetailView productId={id} backHref="/trainee/products" mode="trainee" />;
}
