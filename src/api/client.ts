import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/lib/env';
import { getAccessToken, getRefreshToken } from '@/lib/tokenStorage';
import { useAuthStore } from '@/store/authStore';
import { API_ENDPOINTS } from './endpoints';
import { normalizeAuthTokens } from './adapters/auth';
import { getMockResponse } from './mocks/mockRouter';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let isRefreshing = false;
let refreshSubscribers: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function subscribeTokenRefresh(
  resolve: (token: string) => void,
  reject: (err: unknown) => void
): void {
  refreshSubscribers.push({ resolve, reject });
}

function onRefreshSuccess(newToken: string): void {
  refreshSubscribers.forEach((sub) => sub.resolve(newToken));
  refreshSubscribers = [];
}

function onRefreshFailure(err: unknown): void {
  refreshSubscribers.forEach((sub) => sub.reject(err));
  refreshSubscribers = [];
}

apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export async function performTokenRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  if (env.useMocks) {
    const mockRes = await getMockResponse('POST', API_ENDPOINTS.AUTH_REFRESH, { refreshToken });
    const parsed = normalizeAuthTokens(mockRes);
    useAuthStore.getState().updateAccessToken(parsed.accessToken, parsed.refreshToken);
    return parsed.accessToken;
  }

  // Use bare axios so we do not trigger the response interceptor recursively
  const response = await axios.post(
    `${env.apiBaseUrl}${API_ENDPOINTS.AUTH_REFRESH}`,
    { refresh: refreshToken, refreshToken },
    {
      timeout: 15_000,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    }
  );

  const parsed = normalizeAuthTokens(response.data);
  if (!parsed.accessToken) {
    throw new Error('Refresh response did not include an access token');
  }

  useAuthStore.getState().updateAccessToken(parsed.accessToken, parsed.refreshToken);
  return parsed.accessToken;
}

function handleAuthFailure(): void {
  useAuthStore.getState().clearSession();
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url ?? '';

    const isAuthEndpoint =
      url.includes(API_ENDPOINTS.AUTH_LOGIN) ||
      url.includes(API_ENDPOINTS.AUTH_REFRESH) ||
      url.includes(API_ENDPOINTS.AUTH_LOGOUT);

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh(
            (newToken) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(apiClient(originalRequest));
            },
            (err) => reject(err)
          );
        });
      }

      isRefreshing = true;
      try {
        const newToken = await performTokenRefresh();
        isRefreshing = false;
        onRefreshSuccess(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        onRefreshFailure(refreshError);
        handleAuthFailure();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export async function apiGet<T = unknown>(
  path: string,
  params?: Record<string, string | number | boolean>
): Promise<T> {
  if (env.useMocks) {
    return (await getMockResponse('GET', path, params)) as T;
  }
  const response = await apiClient.get<T>(path, { params });
  return response.data;
}

export async function apiPost<T = unknown>(path: string, body?: unknown): Promise<T> {
  if (env.useMocks) {
    return (await getMockResponse('POST', path, body)) as T;
  }
  const response = await apiClient.post<T>(path, body);
  return response.data;
}

export function getReadableErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    if (data && typeof data === 'object') {
      const msg = data.message ?? data.Message ?? data.error ?? data.title;
      if (typeof msg === 'string' && msg.trim()) return msg;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (!error.response) {
      return 'Unable to reach the server. Check your internet connection or CORS configuration.';
    }
    return `Server error (${error.response.status}). Please try again.`;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
