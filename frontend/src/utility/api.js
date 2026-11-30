import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

function normalizeAxiosError(error) {
  const message =
    error.response?.data?.message ||
    (typeof error.response?.data === 'string' && error.response.data) ||
    error.message ||
    'The request could not be completed.'

  const normalized = new Error(message)
  normalized.status = error.response?.status
  return normalized
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeAxiosError(error)),
)

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, data, headers, params, ...rest } = options
  const response = await apiClient.request({
    url: path,
    method,
    data: data ?? body,
    headers,
    params,
    ...rest,
  })
  return response.status === 204 ? null : response.data
}
