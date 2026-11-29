import { useEffect } from "react";
import { api } from "../services/api";
import { getTokenPayload, replaceToken } from "../services/session";

// Renew the token once it is older than this...
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000;
// ...checking this often (a wall-mounted dashboard may never be reloaded).
const CHECK_EVERY_MS = 60 * 60 * 1000;

// One renewal at a time, whatever mounts the hook.
let refreshing = false;

/**
 * Sliding session: as long as the app is used, the token is renewed well
 * before it expires, so an active device is never sent back to the login page.
 */
export function useSessionKeepAlive(): void {
  useEffect(() => {
    const refreshIfStale = async () => {
      const payload = getTokenPayload();
      if (!payload?.iat || refreshing) return;
      if (Date.now() - payload.iat * 1000 < REFRESH_AFTER_MS) return;

      refreshing = true;
      try {
        const { token } = await api.refreshToken();
        replaceToken(token);
      } catch {
        // Expired session: the API client already redirected to the login page.
        // Network error: keep the current token and retry at the next check.
      } finally {
        refreshing = false;
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshIfStale();
    };

    void refreshIfStale();
    const interval = window.setInterval(refreshIfStale, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
