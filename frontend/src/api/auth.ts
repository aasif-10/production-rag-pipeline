import type {
  LoginRequest,
  LoginResponse,
  LogoutResponse,
} from "../types/api";
import { apiRequest } from "./client";

export function login(credentials: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function logout(): Promise<LogoutResponse> {
  return apiRequest<LogoutResponse>("/api/auth/logout", {
    method: "POST",
  });
}
