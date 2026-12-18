"use client";

import { createContext, useContext, type ReactNode } from "react";
import { authClient } from "../lib/auth-client";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  accountStatus: string;
  storeId: string | null;
  storeName: string | null;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession();

  const sessionUser = data?.user;
  const user: AuthUser | null = sessionUser
    ? {
        id: sessionUser.id,
        name: sessionUser.name,
        email: sessionUser.email,
        image: sessionUser.image ?? null,
        role: sessionUser.role ?? "customer",
        accountStatus: sessionUser.accountStatus ?? "active",
        storeId: sessionUser.storeId ?? null,
        storeName: sessionUser.storeName ?? null,
      }
    : null;

  async function logout(): Promise<void> {
    await authClient.signOut();
  }

  async function refresh(): Promise<void> {
    await refetch();
  }

  return (
    <AuthContext.Provider value={{ user, loading: isPending, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
