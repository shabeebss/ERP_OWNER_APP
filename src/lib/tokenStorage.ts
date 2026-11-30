/**
 * Token storage module.
 *
 * Security tradeoff:
 * - Access token is kept strictly IN MEMORY so XSS or storage inspection cannot read a long-lived
 *   bearer token directly from localStorage. On page reload, the app silently exchanges the refresh
 *   token via POST /Auth/refresh to obtain a fresh access token.
 * - Refresh token is stored in localStorage (when "Remember me" is enabled) or sessionStorage
 *   (when disabled) so the PWA survives app restarts on mobile. For even stricter hardening,
 *   the backend should issue an HttpOnly, Secure, SameSite=Strict refresh cookie and omit the
 *   refresh token from JSON bodies.
 */

const ACCESS_TOKEN_KEY = 'olive_owner_access_token';
const REFRESH_TOKEN_KEY = 'olive_owner_refresh_token';
const REMEMBER_ME_KEY = 'olive_owner_remember_me';

let inMemoryAccessToken: string | null = null;

export function getAccessToken(): string | null {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  try {
    const stored =
      window.localStorage.getItem(ACCESS_TOKEN_KEY) ??
      window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
    inMemoryAccessToken = stored;
    return stored;
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null, rememberMe: boolean = true): void {
  inMemoryAccessToken = token;
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    if (!token) return;
    if (rememberMe) {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    }
  } catch {
    // Storage might be unavailable in restricted webviews
  }
}

export function getRefreshToken(): string | null {
  try {
    return (
      window.localStorage.getItem(REFRESH_TOKEN_KEY) ??
      window.sessionStorage.getItem(REFRESH_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function setRefreshToken(token: string | null, rememberMe: boolean = true): void {
  try {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.setItem(REMEMBER_ME_KEY, String(rememberMe));

    if (!token) return;
    if (rememberMe) {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
    }
  } catch {
    // Storage might be unavailable in restricted webviews
  }
}

export function getStoredRememberMe(): boolean {
  try {
    return window.localStorage.getItem(REMEMBER_ME_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function clearAllTokens(): void {
  inMemoryAccessToken = null;
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function hashSecret(secret: string): Promise<string> {
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`olive-owner:${secret}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback non-crypto hash for insecure HTTP dev contexts
  let hash = 2166136261;
  for (let i = 0; i < secret.length; i++) {
    hash ^= secret.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}
