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

export const adminService = {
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
