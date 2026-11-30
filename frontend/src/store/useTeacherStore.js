import { create } from 'zustand'
import { apiClient } from '../utility/api'

export const useTeacherStore = create((set) => ({
  courses: [],
  batches: [],
  isLoading: true,
  error: '',

  fetchBatches: async () => {
    set({ isLoading: true, error: '' })
    try {
      const { data } = await apiClient.get('/teacher/batches')
      set({
        courses: data.courses,
        batches: data.batches,
        isLoading: false,
      })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  updateBatchState: (updatedBatch) => {
    set((state) => ({
      batches: state.batches.map((item) => (item._id === updatedBatch._id ? updatedBatch : item)),
    }))
  },

  startClass: async (batchId) => {
    const { data } = await apiClient.post(`/teacher/batches/${batchId}/start`)
    set((state) => ({
      batches: state.batches.map((item) => (item._id === batchId ? data.batch : item)),
    }))
    return data.batch
  },

  endClass: async (batchId) => {
    const { data } = await apiClient.post(`/teacher/batches/${batchId}/end`)
    set((state) => ({
      batches: state.batches.map((item) => (item._id === batchId ? data.batch : item)),
    }))
    return data.batch
  },

  toggleAttendance: async (batchId, enabled) => {
    const { data } = await apiClient.post(`/teacher/batches/${batchId}/attendance`, { enabled })
    set((state) => ({
      batches: state.batches.map((item) => (item._id === batchId ? data.batch : item)),
    }))
    return data.batch
  },
}))
