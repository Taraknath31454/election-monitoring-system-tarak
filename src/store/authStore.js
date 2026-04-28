import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/authService';
import { STORAGE_KEYS } from '../constants';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null });

        const result = await authService.login(email, password);

        if (result.success) {
          set({
            user: result.user,
            isAuthenticated: true,
            loading: false,
            error: null
          });
          return true;
        }

        // Display error message (includes approval rejection if applicable)
        set({
          loading: false,
          error: result.error
        });

        return false;
      },

      register: async (userData) => {
        set({ loading: true, error: null });

        const result = await authService.register(userData);

        if (result.success) {
          set({
            loading: false,
            error: null
          });
          return true;
        }

        set({
          loading: false,
          error: result.error
        });

        return false;
      },

      logout: () => {
        authService.logout();
        set({
          user: null,
          isAuthenticated: false,
          error: null
        });
      },

      setUser: (user) => {
        set({
          user,
          isAuthenticated: Boolean(user)
        });
      },

      clearError: () => set({ error: null })
    }),
    {
      name: STORAGE_KEYS.AUTH,
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

