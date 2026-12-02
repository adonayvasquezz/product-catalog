// Única fuente de la sesión: el token en localStorage, como exige el PDF (§7, HU-03 #4).
import { useMemo, useSyncExternalStore } from "react";

export type Role = "admin" | "manager";

export interface Session {
  token: string;
  email: string;
  role: Role;
}

const TOKEN_KEY = "accessToken";
const CHANGE_EVENT = "session-change";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Logout, o un 401 de la API: el token se descarta (HU-03 #6). */
export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Sesión actual. `undefined` mientras no se sabe (en el servidor no hay localStorage);
 * `null` si no hay sesión. Se actualiza sola al iniciar o cerrar sesión, también en otras pestañas.
 */
export function useSession(): Session | null | undefined {
  const token = useSyncExternalStore(subscribe, getToken, () => undefined);
  return useMemo(() => (token === undefined ? undefined : toSession(token)), [token]);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Lee el correo y el rol del propio token, sin verificar la firma: solo sirve para decidir qué
 * mostrar. Los permisos reales los aplica la API (403).
 */
function toSession(token: string | null): Session | null {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return { token, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}
