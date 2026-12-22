import { ApiResponse, PublicRole, SessionUser, UserRole } from "@/types";
import { clearStoredToken, restClient, setStoredToken } from "./apiClient";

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
  username: string;
  password: string;
  rememberMe: boolean;
}

interface BackendUser {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

interface RegisterApiResponse {
  message: string;
  user: BackendUser;
  access_token: string;
}

interface LoginApiResponse {
  message: string;
  access_token: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Member", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function toSessionUser(
  user: BackendUser,
  rememberMe: boolean,
  role: UserRole | null = null
): SessionUser {
  const { firstName, lastName } = splitName(user.name);
  return {
    id: user.id,
    fullName: user.name.trim(),
    firstName,
    lastName,
    email: user.email,
    phone: "",
    role,
    rememberMe,
    onboardingCompleted: false,
    createdAt: user.createdAt ?? new Date().toISOString(),
  };
}

export const ADMIN_LOGIN_DISABLED_MESSAGE =
  "Admin login is currently disabled because the backend does not support an admin role yet.";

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

    if (!res.ok || !res.data?.access_token) {
      return { ok: false, error: res.error || "Unable to sign in." };
    }

    setStoredToken(res.data.access_token);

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

    if (!res.ok || !res.data?.access_token || !res.data.user) {
      return { ok: false, error: res.error || "Unable to create account." };
    }

    setStoredToken(res.data.access_token);
    return { ok: true, data: toSessionUser(res.data.user, true, null) };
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

    return { ok: true, data: toSessionUser(res.data, rememberMe, null) };
  },

  logoutUser(): void {
    clearStoredToken();
  },

  async loginAdmin(payload: AdminLoginPayload): Promise<ApiResponse<SessionUser>> {
    void payload;
    return {
      ok: false,
      error: ADMIN_LOGIN_DISABLED_MESSAGE,
    };
  },

  async assignRole(user: SessionUser, role: PublicRole): Promise<ApiResponse<SessionUser>> {
    return restClient.executeLocal(() => ({
      ...user,
      role: role as UserRole,
    }));
  },
};
