import { ApiResponse, BrandProfile, CredentialFileItem, OrderItem, ProductItem } from "@/types";
import { restClient } from "./apiClient";

export interface BrandRegistrationInput {
  userId: string;
  businessName: string;
  businessEmail: string;
  phone: string;
  category: string;
}

export const brandService = {
  async createDraftProfile(input: BrandRegistrationInput): Promise<ApiResponse<BrandProfile>> {
    return restClient.executeLocal(() => ({
      id: `brd_${Date.now()}`,
      userId: input.userId,
      businessName: input.businessName.trim(),
      businessEmail: input.businessEmail.trim(),
      phone: input.phone.trim(),
      category: input.category.trim(),
      verificationStatus: "pending",
      credentials: [],
      submittedAt: new Date().toISOString(),
    }));
  },

  async attachCredentials(
    profile: BrandProfile,
    files: CredentialFileItem[]
  ): Promise<ApiResponse<BrandProfile>> {
    return restClient.executeLocal(() => ({
      ...profile,
      credentials: files,
      verificationStatus: "pending",
      submittedAt: new Date().toISOString(),
    }));
  },

  computeBrandMetrics(products: ProductItem[], orders: OrderItem[]) {
    const totalRevenueInr = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.totalInr, 0);

    return {
      totalRevenueInr,
      ordersCount: orders.length,
      productViews: 0,
      activeListings: products.filter((p) => p.status === "active").length,
    };
  },
};
