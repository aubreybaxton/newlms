import { create } from 'zustand'
import { apiClient } from '../utility/api'

export const useAuthStore = create((set, get) => ({
  user: null,
  isCheckingSession: false,
  hasCheckedSession: false,
  isUnauthenticated: false,
  sessionError: '',

  checkSession: async ({ force = false } = {}) => {
    const { hasCheckedSession, isCheckingSession, user } = get()
    if (!force && (hasCheckedSession || isCheckingSession)) {
      return user
    }

    set({ isCheckingSession: true, sessionError: '', isUnauthenticated: false })
    try {
      const { data } = await apiClient.get('/auth/session')
      set({
        user: data.user,
        isCheckingSession: false,
        hasCheckedSession: true,
        isUnauthenticated: false,
      })
      return data.user
    } catch (error) {
      if (error.status === 401) {
        set({
          user: null,
          isUnauthenticated: true,
          isCheckingSession: false,
          hasCheckedSession: true,
        })
      } else {
        set({
          user: null,
          sessionError: error.message,
          isCheckingSession: false,
          hasCheckedSession: true,
        })
      }
      return null
    }
  },

  login: async (identifier, password) => {
    const { data } = await apiClient.post('/auth/login', {
      identifier: identifier.trim(),
      password,
    })
    set({
      user: data.user,
      isUnauthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
      sessionError: '',
    })
    return data.user
  },

  logout: async () => {
    await apiClient.post('/auth/logout')
    set({
      user: null,
      isUnauthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
      sessionError: '',
    })
  },
}))
