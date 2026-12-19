import { SESSION_KEY, USERS_KEY, read, write } from "./storage.js";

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


export function loadUsers() {
  return read(USERS_KEY, []);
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
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const salt = [...saltBytes].map((b) => b.toString(16).padStart(2, "0")).join("");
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

