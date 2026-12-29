import { ApiResponse, PublicRole, SessionUser, UserRole } from "@/types";
import { restClient } from "./apiClient";

export interface LoginPayload {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface AdminLoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

type BackendUserRole = "TRAINEE" | "TRAINER" | "BRAND" | "ADMIN";

interface BackendUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  fitnessGoal?: string | null;
  role?: BackendUserRole | null;
  createdAt?: string;
}

interface RegisterApiResponse {
  message: string;
  user: BackendUser;
}

interface LoginApiResponse {
  message: string;
  role?: BackendUserRole | null;
  user?: BackendUser;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Member", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function mapBackendRole(role?: BackendUserRole | null): UserRole | null {
  if (!role) return null;
  const normalized = role.toLowerCase();
  if (
    normalized === "trainee" ||
    normalized === "trainer" ||
    normalized === "brand" ||
    normalized === "admin"
  ) {
    return normalized;
  }
  return null;
}

function toBackendRole(role: PublicRole): Exclude<BackendUserRole, "ADMIN"> {
  return role.toUpperCase() as Exclude<BackendUserRole, "ADMIN">;
}

function toSessionUser(user: BackendUser, rememberMe: boolean): SessionUser {
  const { firstName, lastName } = splitName(user.name);
  return {
    id: user.id,
    fullName: user.name.trim(),
    firstName,
    lastName,
    email: user.email,
    phone: user.phone ?? "",
    fitnessGoal: user.fitnessGoal ?? "",
    role: mapBackendRole(user.role),
    rememberMe,
    onboardingCompleted: false,
    createdAt: user.createdAt ?? new Date().toISOString(),
  };
}

export const authService = {
  async loginUser(payload: LoginPayload): Promise<ApiResponse<SessionUser>> {
    const res = await restClient.request<LoginApiResponse>({
      method: "POST",
      path: "/api/v1/auth/login",
      body: {
        email: payload.identifier.trim(),
        password: payload.password,
      },
    });

    if (!res.ok) {
      return { ok: false, error: res.error || "Unable to sign in." };
    }

    const meRes = await this.getMe(payload.rememberMe);
    if (!meRes.ok || !meRes.data) {
      return { ok: false, error: meRes.error || "Unable to load user profile." };
    }

    return { ok: true, data: meRes.data };
  },

  async registerUser(payload: RegisterPayload): Promise<ApiResponse<SessionUser>> {
    const res = await restClient.request<RegisterApiResponse>({
      method: "POST",
      path: "/api/v1/auth/register",
      body: {
        name: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
      },
    });

    if (!res.ok || !res.data?.user) {
      return { ok: false, error: res.error || "Unable to create account." };
    }

    return { ok: true, data: toSessionUser(res.data.user, true) };
  },

  async getSession(rememberMe = true): Promise<ApiResponse<SessionUser | null>> {
    const res = await restClient.request<{ authenticated: boolean; user: BackendUser | null }>({
      method: "GET",
      path: "/api/v1/auth/session",
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to verify session." };
    }

    return {
      ok: true,
      data: res.data.authenticated && res.data.user ? toSessionUser(res.data.user, rememberMe) : null,
    };
  },

  async getMe(rememberMe = true): Promise<ApiResponse<SessionUser>> {
    const res = await restClient.request<BackendUser>({
      method: "GET",
      path: "/api/v1/users/me",
      auth: true,
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to verify session." };
    }

    return { ok: true, data: toSessionUser(res.data, rememberMe) };
  },

  async logoutUser(): Promise<void> {
    await restClient.request<{ message: string }>({
      method: "POST",
      path: "/api/v1/auth/logout",
    });
  },

  async loginAdmin(payload: AdminLoginPayload): Promise<ApiResponse<SessionUser>> {
    const res = await restClient.request<LoginApiResponse>({
      method: "POST",
      path: "/api/v1/auth/login",
      body: {
        email: payload.email.trim(),
        password: payload.password,
      },
    });

    if (!res.ok) {
      return { ok: false, error: res.error || "Unable to sign in." };
    }

    const meRes = await this.getMe(payload.rememberMe);
    if (!meRes.ok || !meRes.data) {
      await this.logoutUser();
      return { ok: false, error: meRes.error || "Unable to verify administrator session." };
    }

    if (meRes.data.role !== "admin") {
      await this.logoutUser();
      return {
        ok: false,
        error: "Administrator access required.",
      };
    }

    return { ok: true, data: meRes.data };
  },

  async assignRole(role: PublicRole): Promise<ApiResponse<SessionUser>> {
    const res = await restClient.request<BackendUser>({
      method: "PATCH",
      path: "/api/v1/users/me/role",
      body: { role: toBackendRole(role) },
      auth: true,
    });

    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || "Unable to save role." };
    }

    return { ok: true, data: toSessionUser(res.data, true) };
  },
};
