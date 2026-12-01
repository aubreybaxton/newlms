import { create } from 'zustand'
import { apiClient } from '../utility/api'

export const useAdminStore = create((set) => ({
  summary: null,
  recentAttendance: [],
  courses: [],
  teachers: [],
  users: [],
  batches: [],
  students: [],
  attendanceRecords: [],

  fetchDashboardSummary: async () => {
    const [summaryRes, attendanceRes] = await Promise.all([
      apiClient.get('/admin/summary'),
      apiClient.get('/admin/attendance'),
    ])
    set({
      summary: summaryRes.data,
      recentAttendance: attendanceRes.data.attendance,
    })
  },

  fetchCoursesAndTeachers: async () => {
    const [coursesRes, teachersRes] = await Promise.all([
      apiClient.get('/admin/courses'),
      apiClient.get('/admin/teachers'),
    ])
    set({
      courses: coursesRes.data.courses,
      teachers: teachersRes.data.teachers,
    })
  },

  saveCourse: async (courseId, payload) => {
    const { data } = courseId
      ? await apiClient.patch(`/admin/courses/${courseId}`, payload)
      : await apiClient.post('/admin/courses', payload)

    set((state) => ({
      courses: courseId
        ? state.courses.map((course) => (course._id === data.course._id ? data.course : course))
        : [data.course, ...state.courses],
    }))
    return data.course
  },

  deleteCourse: async (courseId) => {
    await apiClient.delete(`/admin/courses/${courseId}`)
    set((state) => ({
      courses: state.courses.filter((course) => course._id !== courseId),
    }))
  },

  fetchUsers: async () => {
    const { data } = await apiClient.get('/admin/users')
    set({ users: data.users })
    return data.users
  },

  saveUser: async (userId, payload) => {
    const { data } = userId
      ? await apiClient.patch(`/admin/users/${userId}`, payload)
      : await apiClient.post('/admin/users', payload)

    set((state) => ({
      users: userId
        ? state.users.map((item) => (item._id === data.user._id ? data.user : item))
        : [data.user, ...state.users],
    }))
    return data.user
  },

  deleteUser: async (userId) => {
    await apiClient.delete(`/admin/users/${userId}`)
    set((state) => ({
      users: state.users.filter((item) => item._id !== userId),
    }))
  },

  fetchBatchesAndCourses: async () => {
    const [batchesRes, coursesRes, teachersRes, studentsRes] = await Promise.all([
      apiClient.get('/superadmin/batches'),
      apiClient.get('/admin/courses'),
      apiClient.get('/admin/teachers'),
      apiClient.get('/admin/students'),
    ])
    set({
      batches: batchesRes.data.batches,
      courses: coursesRes.data.courses,
      teachers: teachersRes.data.teachers,
      students: studentsRes.data.students,
    })
  },

  createBatch: async (payload) => {
    const { data } = await apiClient.post('/superadmin/batches', payload)
    set((state) => ({
      batches: [data.batch, ...state.batches],
    }))
    return data.batch
  },

  updateBatch: async (batchId, payload) => {
    const { data } = await apiClient.patch(`/superadmin/batches/${batchId}`, payload)
    set((state) => ({
      batches: state.batches.map((item) => (item._id === data.batch._id ? data.batch : item)),
    }))
    return data.batch
  },

  deleteBatch: async (batchId) => {
    await apiClient.delete(`/superadmin/batches/${batchId}`)
    set((state) => ({
      batches: state.batches.filter((item) => item._id !== batchId),
    }))
  },

  fetchAttendanceReport: async () => {
    const [studentsRes, attendanceRes] = await Promise.all([
      apiClient.get('/admin/students'),
      apiClient.get('/admin/attendance'),
    ])
    set({
      students: studentsRes.data.students,
      attendanceRecords: attendanceRes.data.attendance,
    })
  },
}))
