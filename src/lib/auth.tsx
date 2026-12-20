"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type User = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "customer";
  photoURL?: string;
  cartCount?: number;
};
type AuthValue = {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthValue>({
  user: null,
  loading: true,
  refresh: async () => {},
  logout: async () => {},
});
export function dashboardFor(role: User["role"]) {
  return `/dashboard/${role === "admin" ? "admin" : role === "manager" ? "manager" : "customer"}/overview`;
}
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });
      const result = await response.json();
      setUser(response.ok ? (result.data?.user ?? result.data ?? null) : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
