import { create } from 'zustand'

function getInitialSidebarState() {
  try {
    return localStorage.getItem('sidebar_collapsed') === 'true'
  } catch {
    return false
  }
}

function persistSidebarState(collapsed) {
  try {
    localStorage.setItem('sidebar_collapsed', String(collapsed))
  } catch {
    // Ignore local storage write errors
  }
}

export const useUiStore = create((set) => ({
  isSidebarCollapsed: getInitialSidebarState(),

  setSidebarCollapsed: (collapsed) => {
    persistSidebarState(collapsed)
    set({ isSidebarCollapsed: collapsed })
  },

  toggleSidebar: () => {
    set((state) => {
      const next = !state.isSidebarCollapsed
      persistSidebarState(next)
      return { isSidebarCollapsed: next }
    })
  },
}))
