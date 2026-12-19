import { useCallback, useEffect, useState } from "react";

import * as authApi from "../api/auth";
import { setUnauthorizedListener } from "../api/client";
import type { LoginData, LoginRequest } from "../types/api";

const SESSION_USER_KEY = "rag_session_user";

export function useAuth() {
  const [user, setUser] = useState<LoginData | null>(() => {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as LoginData;
    } catch {
      return null;
    }
  });

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(SESSION_USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedListener(clearSession);
    return () => setUnauthorizedListener(null);
  }, [clearSession]);

  const signIn = async (credentials: LoginRequest) => {
    const response = await authApi.login(credentials);
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(response.data));
    setUser(response.data);
    return response.data;
  };

  const signOut = async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
    }
  };

  return { user, signIn, signOut };
}
