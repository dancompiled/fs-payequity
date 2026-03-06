import { api, setToken, clearToken } from "./client";

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  company_id: string;
}

interface LoginResponse {
  token: string;
  user: AuthUser;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const data = await api.post<LoginResponse>("/auth/login", { email, password });
  setToken(data.token);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await api.delete("/auth/logout");
  } finally {
    clearToken();
  }
}

export async function getMe(): Promise<AuthUser> {
  const data = await api.get<{ user: AuthUser }>("/auth/me");
  return data.user;
}
