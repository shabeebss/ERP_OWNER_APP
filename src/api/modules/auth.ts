import { apiPost } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { AuthTokensNormalized, normalizeAuthTokens } from '@/api/adapters/auth';

export interface LoginPayload {
  username: string;
  password: string;
}

export async function loginRequest(payload: LoginPayload): Promise<AuthTokensNormalized> {
  const raw = await apiPost(API_ENDPOINTS.AUTH_LOGIN, {
    username: payload.username,
    email: payload.username,
    password: payload.password,
  });
  return normalizeAuthTokens(raw);
}

export async function logoutRequest(refreshToken: string | null): Promise<void> {
  try {
    await apiPost(API_ENDPOINTS.AUTH_LOGOUT, refreshToken ? { refreshToken } : {});
  } catch {
    // Always clear local session even if server logout fails/expires
  }
}
