
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  loginUser,
  getCurrentUser,
  type LoginData,
  type User,
} from "@/services/auth.service";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginData) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (data) => {
        set({ isLoading: true });

        try {
          const tokenResponse = await loginUser(data);

          const user = await getCurrentUser(
            tokenResponse.access_token
          );

          set({
            user,
            token: tokenResponse.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    }),
    {
      name: "evalops-auth",
    }
  )
);
