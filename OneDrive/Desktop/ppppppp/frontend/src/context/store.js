import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      error: null,

      login: (userData, accessToken, refreshToken) => {
        set({
          user: userData,
          accessToken,
          refreshToken,
          error: null,
        });
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          error: null,
        });
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      },

      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData },
        }));
      },

      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),

      isAuthenticated: () => get().accessToken !== null,
      isAdmin: () => get().user?.role === 'admin' || get().user?.role === 'super_admin',
    }),
    {
      name: 'auth-store',
    }
  )
);

export const useQuizStore = create((set) => ({
  quizzes: [],
  currentQuiz: null,
  isLoading: false,
  error: null,

  setQuizzes: (quizzes) => set({ quizzes }),
  setCurrentQuiz: (quiz) => set({ currentQuiz: quiz }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

export const useAnalyticsStore = create((set) => ({
  analytics: null,
  leaderboard: null,
  placementReadiness: null,
  strengths: [],
  weaknesses: [],
  isLoading: false,
  error: null,

  setAnalytics: (analytics) => set({ analytics }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setPlacementReadiness: (score) => set({ placementReadiness: score }),
  setStrengthsWeaknesses: (strengths, weaknesses) =>
    set({ strengths, weaknesses }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
