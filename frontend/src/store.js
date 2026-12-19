// Local-only accounts and progress. No keys, no server: everything
// lives in this browser's localStorage so the studio works offline
// and in a classroom with no sign-up friction beyond a name.
import { useCallback, useEffect, useState } from "react";

const USERS_KEY = "qubittouch.users.v1";
const SESSION_KEY = "qubittouch.session.v1";
const progressKey = (email) => `qubittouch.progress.${email || "guest"}.v1`;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app keeps working in memory.
  }
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(digest)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Non-secure contexts have no SubtleCrypto; a local demo hash only.
  let h = 5381;
  for (const byte of data) h = ((h << 5) + h + byte) >>> 0;
  return `local-${h.toString(16)}`;
}

export const emptyProgress = () => ({
  completedModules: [],
  moduleScores: {},
  skills: {}, // competency id -> 0..100
  assessment: null, // { goal, answers, takenAt }
  roadmap: [], // module ids in recommended order
  puzzlesSolved: [],
  challengesPassed: [],
  raceRuns: 0,
  gateUsage: {},
  activity: [], // { type, detail, at } newest last, capped
  createdAt: new Date().toISOString(),
});

export function loadUsers() {
  return read(USERS_KEY, []);
}

export function loadProgress(email) {
  return { ...emptyProgress(), ...read(progressKey(email), {}) };
}

export function saveProgress(email, progress) {
  write(progressKey(email), progress);
}

export async function registerUser(name, email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const users = loadUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("That email is already registered. Log in instead.");
  }
  if (password.length < 6) {
    throw new Error("Password needs at least 6 characters.");
  }
  const salt = Math.random().toString(36).slice(2, 10);
  const user = {
    name: name.trim(),
    email: cleanEmail,
    salt,
    passwordHash: await hashPassword(password, salt),
    role: users.length === 0 ? "admin" : "student",
    joinedAt: new Date().toISOString(),
  };
  write(USERS_KEY, [...users, user]);
  write(SESSION_KEY, cleanEmail);
  return publicUser(user);
}

export async function loginUser(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const user = loadUsers().find((u) => u.email === cleanEmail);
  if (!user) throw new Error("No account with that email. Register first.");
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("Wrong password.");
  write(SESSION_KEY, cleanEmail);
  return publicUser(user);
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser() {
  const email = read(SESSION_KEY, null);
  const user = loadUsers().find((u) => u.email === email);
  return user ? publicUser(user) : null;
}

function publicUser(user) {
  const { name, email, role, joinedAt } = user;
  return { name, email, role, joinedAt };
}

// One hook owns session + progress so every page reads the same state
// and every action is logged for skills, badges and admin analytics.
export function useQubitTouch() {
  const [user, setUser] = useState(currentUser);
  const [progress, setProgress] = useState(() =>
    loadProgress(currentUser()?.email),
  );

  useEffect(() => {
    setProgress(loadProgress(user?.email));
  }, [user?.email]);

  const update = useCallback(
    (mutate, event) => {
      setProgress((current) => {
        const next = mutate(structuredClone(current)) || current;
        if (event) {
          next.activity = [
            ...next.activity,
            { ...event, at: new Date().toISOString() },
          ].slice(-500);
        }
        saveProgress(user?.email, next);
        return next;
      });
    },
    [user?.email],
  );

  const logEvent = useCallback(
    (type, detail) => {
      update(
        (next) => {
          if (type === "gate") {
            next.gateUsage[detail] = (next.gateUsage[detail] || 0) + 1;
          }
          if (
            type === "challenge" &&
            !next.challengesPassed.includes(detail)
          ) {
            next.challengesPassed.push(detail);
          }
          if (type === "race") next.raceRuns += 1;
          return next;
        },
        { type, detail },
      );
    },
    [update],
  );

  return { user, setUser, progress, update, logEvent };
}
