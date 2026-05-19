export type Session = {
  user: "rosadesierra" | "deinerdeurbay";
  timestamp: number;
};

const SESSION_KEY = "amor_session";

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const session = localStorage.getItem(SESSION_KEY);
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
};

export const setSession = (user: Session["user"]) => {
  if (typeof window === "undefined") return;
  const session: Session = {
    user,
    timestamp: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  // Set cookie for middleware support
  document.cookie = `${SESSION_KEY}=${JSON.stringify(session)}; path=/; max-age=86400; SameSite=Lax`;
};

export const clearSession = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  document.cookie = `${SESSION_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};

