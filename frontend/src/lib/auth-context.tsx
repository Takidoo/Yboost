"use client";

// Contexte d'authentification global (client). Source de vérité : le JWT en localStorage.
// On décode le payload du token pour récupérer l'id + le rôle sans appel réseau,
// et on hydrate le profil complet via /users/me.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CurrentUser, Role } from "./types";
import {
  clearToken,
  getToken,
  login as apiLogin,
  me as apiMe,
  register as apiRegister,
  setToken,
} from "./client-api";

interface AuthState {
  userId: string | null;
  role: Role | null;
  profile: CurrentUser | null;
  ready: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

// Décode le payload d'un JWT (partie centrale, base64url) sans dépendance externe.
function decodeJwt(token: string): { id: string; role: Role } | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(json);
    if (data.exp && Date.now() >= data.exp * 1000) return null; // expiré
    return { id: data.id, role: data.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [profile, setProfile] = useState<CurrentUser | null>(null);
  const [ready, setReady] = useState(false);

  const hydrate = useCallback(async (token: string) => {
    const decoded = decodeJwt(token);
    if (!decoded) {
      clearToken();
      return false;
    }
    setUserId(decoded.id);
    setRole(decoded.role);
    try {
      setProfile(await apiMe());
    } catch {
      // Token rejeté par le backend → on nettoie.
      clearToken();
      setUserId(null);
      setRole(null);
      return false;
    }
    return true;
  }, []);

  // Restauration de session au montage.
  useEffect(() => {
    const token = getToken();
    if (token) {
      hydrate(token).finally(() => setReady(true));
    } else {
      setReady(true);
    }
  }, [hydrate]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { token } = await apiLogin(email, password);
      setToken(token);
      await hydrate(token);
    },
    [hydrate],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { token } = await apiRegister(name, email, password);
      setToken(token);
      await hydrate(token);
    },
    [hydrate],
  );

  const logout = useCallback(() => {
    clearToken();
    setUserId(null);
    setRole(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      userId,
      role,
      profile,
      ready,
      isAuthenticated: Boolean(userId),
      login,
      register,
      logout,
    }),
    [userId, role, profile, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
