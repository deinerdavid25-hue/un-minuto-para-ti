export type Session = {
  user: "rosadesierra" | "deinerdeurbay";
  timestamp: number;
};

const SESSION_KEY = "amor_session";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const segment = `; ${document.cookie}`.split(`; ${name}=`);
  if (segment.length < 2) return undefined;
  return segment.pop()?.split(";").shift();
}

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const session = localStorage.getItem(SESSION_KEY);
  if (!session) return null;
  try {
    return JSON.parse(session) as Session;
  } catch {
    return null;
  }
};

/** True if hay datos de sesión en localStorage o cookie (alineado con el middleware). */
export const hasActiveSession = (): boolean => {
  if (typeof window === "undefined") return false;
  if (getSession()) return true;
  const raw = readCookie(SESSION_KEY);
  return raw !== undefined && raw.length > 0;
};

export const setSession = (user: Session["user"]) => {
  if (typeof window === "undefined") return;
  const session: Session = {
    user,
    timestamp: Date.now(),
  };
  const json = JSON.stringify(session);
  localStorage.setItem(SESSION_KEY, json);
  document.cookie = `${SESSION_KEY}=${json}; path=/; max-age=86400; SameSite=Lax`;
};

export const clearSession = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  document.cookie = `${SESSION_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
};
