import {
  ApiResponse,
  BrandProfile,
  ProductItem,
  SessionUser,
  TrainerProfile,
  VerificationRequest,
  VerificationStatus,
} from "@/types";
import { restClient } from "./apiClient";

export interface AdminOverviewMetrics {
  totalUsers: number;
  activeTrainers: number;
  activeBrands: number;
  pendingReviews: number;
  listedProducts: number;
  workoutsLogged: number;
}

export interface BackendAdminOverview {
  totalUsers: number;
  totalTrainers: number;
  activeTrainers: number;
  totalBrands: number;
  activeBrands: number;
  pendingReviews: number;
}

export interface AdminCommunityUser {
  id: string;
  name: string;
  email: string;
  role: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLoginEvent {
  id: string;
  name: string;
  email: string;
  role: string | null;
  method: "PASSWORD" | "GOOGLE";
  createdAt: string;
}

export interface AdminLoginsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminLoginsResponse {
  logins: AdminLoginEvent[];
  pagination: AdminLoginsPagination;
}

export const adminService = {
  async getOverview(): Promise<ApiResponse<BackendAdminOverview>> {
    const res = await restClient.request<{ overview: BackendAdminOverview }>({
      method: "GET",
      path: "/api/v1/admin/overview",
      auth: true,
    });

    if (!res.ok || !res.data?.overview) {
      return { ok: false, error: res.error || "Unable to load admin overview." };
    }

    return { ok: true, data: res.data.overview };
  },

  async getUsers(): Promise<ApiResponse<AdminCommunityUser[]>> {
    const res = await restClient.request<{ users: AdminCommunityUser[] }>({
      method: "GET",
      path: "/api/v1/admin/users",
      auth: true,
    });

    if (!res.ok || !Array.isArray(res.data?.users)) {
      return { ok: false, error: res.error || "Unable to load community users." };
    }

    return { ok: true, data: res.data.users };
  },

  async getLogins(
    page = 1,
    limit = 20
  ): Promise<ApiResponse<AdminLoginsResponse>> {
    const res = await restClient.request<AdminLoginsResponse>({
      method: "GET",
      path: `/api/v1/admin/logins?page=${encodeURIComponent(String(page))}&limit=${encodeURIComponent(String(limit))}`,
      auth: true,
    });

    if (!res.ok || !res.data || !Array.isArray(res.data.logins)) {
      return { ok: false, error: res.error || "Unable to load login log." };
    }

    return { ok: true, data: res.data };
  },

  async updateVerificationStatus(
    requests: VerificationRequest[],
    requestId: string,
    status: VerificationStatus
  ): Promise<ApiResponse<VerificationRequest[]>> {
    return restClient.executeLocal(() =>
      requests.map((req) => (req.id === requestId ? { ...req, status } : req))
    );
  },

  computeOverview(params: {
    users: SessionUser[];
    trainers: TrainerProfile[];
    brands: BrandProfile[];
    requests: VerificationRequest[];
    products: ProductItem[];
    workoutsLogged: number;
  }): AdminOverviewMetrics {
    return {
      totalUsers: params.users.filter((u) => u.role !== "admin").length,
      activeTrainers: params.trainers.filter((t) => t.verificationStatus === "verified").length,
      activeBrands: params.brands.filter((b) => b.verificationStatus === "verified").length,
      pendingReviews: params.requests.filter(
        (r) => r.status === "pending" || r.status === "in_review"
      ).length,
      listedProducts: params.products.length,
      workoutsLogged: params.workoutsLogged,
    };
  },
};
