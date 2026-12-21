import { ApiResponse, ProductCategory, ProductItem } from "@/types";
import { restClient } from "./apiClient";

export interface CreateProductInput {
  brandId: string;
  brandName: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  priceInr: number;
  stock: number;
  sku: string;
  description: string;
  highlights: string[];
}

export const productService = {
  async createProduct(input: CreateProductInput): Promise<ApiResponse<ProductItem>> {
    return restClient.executeLocal(() => ({
      id: `prd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      brandId: input.brandId,
      brandName: input.brandName,
      name: input.name.trim(),
      subtitle: input.subtitle.trim(),
      category: input.category,
      priceInr: Number(input.priceInr),
      stock: Number(input.stock),
      sku: input.sku.trim().toUpperCase(),
      description: input.description.trim(),
      highlights: input.highlights.filter(Boolean),
      rating: 0,
      reviewCount: 0,
      status: "active",
      createdAt: new Date().toISOString(),
    }));
  },

  filterProducts(
    products: ProductItem[],
    category: ProductCategory | "All",
    query: string
  ): ProductItem[] {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  },
};
