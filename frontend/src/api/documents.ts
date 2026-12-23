import type {
  DocumentDeleteResponse,
  DocumentListResponse,
  DocumentUploadResponse,
} from "../types/api";
import { apiRequest } from "./client";

export function listDocuments(): Promise<DocumentListResponse> {
  return apiRequest<DocumentListResponse>("/api/documents");
}

export function uploadDocument(file: File): Promise<DocumentUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<DocumentUploadResponse>("/api/upload", {
    method: "POST",
    body: formData,
  });
}

export function deleteDocument(
  documentId: string
): Promise<DocumentDeleteResponse> {
  return apiRequest<DocumentDeleteResponse>(`/api/documents/${documentId}`, {
    method: "DELETE",
  });
}
