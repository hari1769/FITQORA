import { ApiResponse } from "@/types";
import { restClient } from "./apiClient";

export interface AssistantChatResponse {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
  model: string;
}

export const assistantService = {
  async sendMessage(question: string): Promise<ApiResponse<AssistantChatResponse> & { status?: number }> {
    const res = await restClient.request<AssistantChatResponse>({
      method: "POST",
      path: "/api/v1/assistant/chat",
      body: { question },
      auth: true,
    });

    if (!res.ok || !res.data) {
      return {
        ok: false,
        status: res.status,
        error: res.error || "Unable to reach FITQORA Assistant right now.",
      };
    }

    return {
      ok: true,
      status: res.status,
      data: res.data,
    };
  },
};
