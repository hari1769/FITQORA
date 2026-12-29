import {
  ApiResponse,
  BrandProfile,
  CredentialFileItem,
  OrderItem,
  ProductItem,
  VerificationStatus,
} from "@/types";
import { restClient } from "./apiClient";

export interface BrandRegistrationInput {
  userId: string;
  businessName: string;
  businessEmail: string;
  phone: string;
  category: string;
}

interface BackendBrandProfile {
  id: string;
  userId: string;
  businessName: string;
  businessEmail: string;
  phone: string;
  category: string;
  gstNumber: string | null;
  verificationStatus: string;
  createdAt: string;
  updatedAt: string;
}

function toBrandProfile(
  profile: BackendBrandProfile,
  existingCredentials: CredentialFileItem[] = []
): BrandProfile {
  const status: VerificationStatus =
    profile.verificationStatus === "in_review" ||
    profile.verificationStatus === "verified" ||
    profile.verificationStatus === "rejected"
      ? profile.verificationStatus
      : "pending";

  return {
    id: profile.id,
    userId: profile.userId,
    businessName: profile.businessName,
    businessEmail: profile.businessEmail,
    phone: profile.phone,
    category: profile.category,
    gstNumber: profile.gstNumber ?? undefined,
    verificationStatus: status,
    credentials: existingCredentials,
    submittedAt: profile.updatedAt ?? profile.createdAt,
  };
}

export const brandService = {
  async getMyProfile(
    existingCredentials: CredentialFileItem[] = []
  ): Promise<ApiResponse<BrandProfile | null>> {
    const res = await restClient.request<{ profile: BackendBrandProfile | null }>({
      method: "GET",
      path: "/api/v1/brands/profile/me",
      auth: true,
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to load brand profile." };
    }

    return {
      ok: true,
      data: res.data.profile ? toBrandProfile(res.data.profile, existingCredentials) : null,
    };
  },

  async saveProfile(
    input: Omit<BrandRegistrationInput, "userId">,
    existingCredentials: CredentialFileItem[] = []
  ): Promise<ApiResponse<BrandProfile>> {
    const res = await restClient.request<{ profile: BackendBrandProfile }>({
      method: "POST",
      path: "/api/v1/brands/profile",
      body: {
        businessName: input.businessName.trim(),
        businessEmail: input.businessEmail.trim(),
        phone: input.phone.trim(),
        category: input.category.trim(),
      },
      auth: true,
    });

    if (!res.ok || !res.data?.profile) {
      return { ok: false, error: res.error || "Unable to save brand profile." };
    }

    return {
      ok: true,
      data: toBrandProfile(res.data.profile, existingCredentials),
    };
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
