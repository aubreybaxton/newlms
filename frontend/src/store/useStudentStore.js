import { create } from 'zustand'
import { apiClient } from '../utility/api'

export const useStudentStore = create((set, get) => ({
  courses: [],
  sessions: [],
  attendance: [],

  fetchCourses: async () => {
    const { data } = await apiClient.get('/student/courses')
    set({ courses: data.courses })
    return data.courses
  },

  fetchOverview: async () => {
    const [coursesRes, attendanceRes] = await Promise.all([
      apiClient.get('/student/courses'),
      apiClient.get('/student/attendance'),
    ])
    set({
      courses: coursesRes.data.courses,
      attendance: attendanceRes.data.attendance,
    })
  },

  fetchAttendanceData: async () => {
    const [sessionsRes, attendanceRes] = await Promise.all([
      apiClient.get('/student/attendance/sessions'),
      apiClient.get('/student/attendance'),
    ])
    set({
      sessions: sessionsRes.data.sessions,
      attendance: attendanceRes.data.attendance,
    })
  },

  scanAttendance: async (token) => {
    await apiClient.post('/student/attendance/scan', { token: token.trim() })
    await get().fetchAttendanceData()
  },
}))
