import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

export const patientsApi = {
  list: () => api.get('/patients/'),
  create: (data: { name: string; age?: number; sex?: string }) => api.post('/patients/', data),
  get: (id: number) => api.get(`/patients/${id}`),
  update: (id: number, data: Record<string, unknown>) => api.patch(`/patients/${id}`, data),
  delete: (id: number) => api.delete(`/patients/${id}`),
}

export const measurementsApi = {
  upload: (patientId: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/measurements/upload/${patientId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getByPatient: (patientId: number) => api.get(`/measurements/patient/${patientId}`),
  get: (id: number) => api.get(`/measurements/${id}`),
  delete: (id: number) => api.delete(`/measurements/${id}`),
}
