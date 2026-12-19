import type { DocumentUploadResponse } from "../types/api";
import { apiRequest } from "./client";

export function uploadDocument(file: File): Promise<DocumentUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<DocumentUploadResponse>("/api/upload", {
    method: "POST",
    body: formData,
  });
}
