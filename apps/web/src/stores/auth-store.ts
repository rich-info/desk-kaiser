import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@desk-kaiser/shared";

interface AuthState {
  user: User | null;
  sessionId: string | null;
  workspaceId: string | null;
  isAuthenticated: boolean;
  setupComplete: boolean | null;
  setAuth: (user: User, sessionId: string, workspaceId?: string) => void;
  setSetupComplete: (v: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      sessionId: null,
      workspaceId: null,
      isAuthenticated: false,
      setupComplete: null,
      setAuth: (user, sessionId, workspaceId) => {
        localStorage.setItem("desk-kaiser-session", sessionId);
        if (workspaceId) localStorage.setItem("desk-kaiser-workspace", workspaceId);
        set({ user, sessionId, workspaceId: workspaceId ?? null, isAuthenticated: true });
      },
      setSetupComplete: (v) => set({ setupComplete: v }),
      logout: () => {
        localStorage.removeItem("desk-kaiser-session");
        localStorage.removeItem("desk-kaiser-workspace");
        set({ user: null, sessionId: null, workspaceId: null, isAuthenticated: false });
      },
    }),
    { name: "desk-kaiser-auth" },
  ),
);
