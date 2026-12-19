// Browser storage helpers. Everything is local-only: no keys, no
// server, progress lives in localStorage so the studio works offline.

export const USERS_KEY = "qubittouch.users.v1";
export const SESSION_KEY = "qubittouch.session.v1";
export const progressKey = (email) =>
  `qubittouch.progress.${email || "guest"}.v1`;

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app keeps working in memory.
  }
}
