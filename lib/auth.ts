"use client";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "resident";
};

export type SessionData = {
  token: string;
  user: SessionUser;
};

const SESSION_KEY = "smiu-session";

export function saveSession(session: SessionData) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): SessionData | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
