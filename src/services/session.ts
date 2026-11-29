// Where the auth token lives.
// - "Remember me" sessions are kept in localStorage: they survive browser
//   restarts (wall-mounted tablets, kiosks).
// - Other sessions are kept in sessionStorage: they end with the browser.

const TOKEN_KEY = "token";

export interface TokenPayload {
  /** Issued at (seconds since epoch) */
  iat?: number;
  /** Expires at (seconds since epoch) */
  exp?: number;
  remember?: boolean;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string, remember: boolean): void {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

/** Swap in a renewed token without changing where the session is stored. */
export function replaceToken(token: string): void {
  const storage = localStorage.getItem(TOKEN_KEY) !== null ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

/** Decoded (not verified) JWT payload of the current token. */
export function getTokenPayload(): TokenPayload | null {
  const token = getToken();
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as TokenPayload;
  } catch {
    return null;
  }
}

/** Send the user back to the login page after the session died. */
export function redirectToLogin(): void {
  clearToken();
  if (window.location.pathname !== "/login") {
    window.location.assign("/login?expired=1");
  }
}
