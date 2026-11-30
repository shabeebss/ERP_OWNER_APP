const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'https://backend.olivepublications.in';
const useProxy = (import.meta.env.VITE_USE_PROXY as string | undefined) === 'true';

export const env = {
  apiBaseUrl: useProxy ? '/api' : rawBaseUrl.replace(/\/+$/, ''),
  rawApiBaseUrl: rawBaseUrl.replace(/\/+$/, ''),
  useMocks: (import.meta.env.VITE_USE_MOCKS as string | undefined) === 'true',
  useProxy,
  isDev: import.meta.env.DEV,
  appVersion: '1.0.0',
} as const;
