import type {
  AskRequest,
  AskResponse,
  ConversationDeleteResponse,
  ConversationListResponse,
  ConversationMessagesResponse,
} from "../types/api";
import { apiRequest } from "./client";

export function listConversations(): Promise<ConversationListResponse> {
  return apiRequest<ConversationListResponse>("/api/conversations");
}

export function getConversationMessages(
  conversationId: string
): Promise<ConversationMessagesResponse> {
  return apiRequest<ConversationMessagesResponse>(
    `/api/conversations/${conversationId}/messages`
  );
}

export function askQuestion(payload: AskRequest): Promise<AskResponse> {
  return apiRequest<AskResponse>("/api/ask", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteConversation(
  conversationId: string
): Promise<ConversationDeleteResponse> {
  return apiRequest<ConversationDeleteResponse>(
    `/api/conversations/${conversationId}`,
    {
      method: "DELETE",
    }
  );
}
