import { ApiResponse } from "@/types";

export interface RequestConfig {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
}

/**
 * REST API-ready transport interface.
 * Currently executes purely against client-side state without inventing backend URLs
 * or performing network requests until a real API base URL is configured.
 */
export interface RestTransport {
  isConfigured: () => boolean;
  executeLocal: <T>(handler: () => T) => Promise<ApiResponse<T>>;
}

export const restClient: RestTransport = {
  isConfigured: () => false,
  async executeLocal<T>(handler: () => T): Promise<ApiResponse<T>> {
    try {
      const data = handler();
      return { ok: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected client error.";
      return { ok: false, error: message };
    }
  },
};
