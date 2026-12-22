import { ApiResponse } from "@/types";

const TOKEN_STORAGE_KEY = "fitqora_access_token";

export interface RequestConfig {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  auth?: boolean;
}

export interface ApiClientResponse<T> extends ApiResponse<T> {
  status?: number;
}

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota or access errors
  }
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const msg = (payload as { message?: unknown }).message;
    if (Array.isArray(msg)) {
      const joined = msg.filter((item): item is string => typeof item === "string").join(" ");
      if (joined) return joined;
    } else if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }
  return fallback;
}

/**
 * REST API transport.
 * Auth calls use NEXT_PUBLIC_API_URL; browser-only preview modules continue using executeLocal.
 */
export interface RestTransport {
  isConfigured: () => boolean;
  executeLocal: <T>(handler: () => T) => Promise<ApiResponse<T>>;
  request: <T>(config: RequestConfig) => Promise<ApiClientResponse<T>>;
}

export const restClient: RestTransport = {
  isConfigured: () => Boolean(getApiBaseUrl()),

  async executeLocal<T>(handler: () => T): Promise<ApiResponse<T>> {
    try {
      const data = handler();
      return { ok: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected client error.";
      return { ok: false, error: message };
    }
  },

  async request<T>(config: RequestConfig): Promise<ApiClientResponse<T>> {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return {
        ok: false,
        error: "API URL is not configured. Set NEXT_PUBLIC_API_URL in your environment.",
      };
    }

    const headers: Record<string, string> = {};
    if (config.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (config.auth) {
      const token = getStoredToken();
      if (!token) {
        clearStoredToken();
        unauthorizedHandler?.();
        return { ok: false, status: 401, error: "Authentication required." };
      }
      headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(`${baseUrl}${config.path}`, {
        method: config.method,
        headers,
        body: config.body !== undefined ? JSON.stringify(config.body) : undefined,
      });
    } catch {
      return {
        ok: false,
        error: "Unable to reach the server. Please make sure the backend is running and try again.",
      };
    }

    let payload: unknown = null;
    const text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      if (config.auth && response.status === 401) {
        clearStoredToken();
        unauthorizedHandler?.();
      }
      return {
        ok: false,
        status: response.status,
        error: extractErrorMessage(payload, `Request failed (${response.status}).`),
      };
    }

    return {
      ok: true,
      status: response.status,
      data: payload as T,
    };
  },
};
