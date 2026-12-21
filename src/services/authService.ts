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
  username: string;
  password: string;
  rememberMe: boolean;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Member", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export const authService = {
  async loginUser(payload: LoginPayload): Promise<ApiResponse<SessionUser>> {
    return restClient.executeLocal(() => {
      const raw = payload.identifier.trim();
      const display = raw.includes("@") ? raw.split("@")[0] : raw;
      const { firstName, lastName } = splitName(display.replace(/[._-]+/g, " "));
      return {
        id: `usr_${Date.now()}`,
        fullName: [firstName, lastName].filter(Boolean).join(" "),
        firstName,
        lastName,
        email: raw.includes("@") ? raw : "",
        phone: "",
        role: null,
        rememberMe: payload.rememberMe,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
    });
  },

  async registerUser(payload: RegisterPayload): Promise<ApiResponse<SessionUser>> {
    return restClient.executeLocal(() => {
      const { firstName, lastName } = splitName(payload.fullName);
      return {
        id: `usr_${Date.now()}`,
        fullName: payload.fullName.trim(),
        firstName,
        lastName,
        email: payload.email.trim(),
        phone: "",
        role: null,
        rememberMe: true,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
    });
  },

  async loginAdmin(payload: AdminLoginPayload): Promise<ApiResponse<SessionUser>> {
    return restClient.executeLocal(() => {
      const raw = payload.username.trim();
      const { firstName, lastName } = splitName(raw.includes("@") ? raw.split("@")[0] : raw);
      return {
        id: `adm_${Date.now()}`,
        fullName: [firstName, lastName].filter(Boolean).join(" "),
        firstName,
        lastName,
        email: raw.includes("@") ? raw : "",
        phone: "",
        role: "admin",
        rememberMe: payload.rememberMe,
        onboardingCompleted: true,
        createdAt: new Date().toISOString(),
      };
    });
  },

  async assignRole(user: SessionUser, role: PublicRole): Promise<ApiResponse<SessionUser>> {
    return restClient.executeLocal(() => ({
      ...user,
      role: role as UserRole,
    }));
  },
};
