import type { AskRequest, AskResponse } from "../types/api";
import { apiRequest } from "./client";

export function askQuestion(payload: AskRequest): Promise<AskResponse> {
  return apiRequest<AskResponse>("/api/ask", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
