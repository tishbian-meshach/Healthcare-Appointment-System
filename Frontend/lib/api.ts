const API_BASE_URL = 'http://localhost:8080'

interface ApiResponse<T> {
  data?: T
  error?: string
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`
      const token = localStorage.getItem('token')

      const config: RequestInit = {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
        ...options,
      }

      const response = await fetch(url, config)

      // Handle 401 Unauthorized - token expired
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userType')
        localStorage.removeItem('userName')
        window.location.href = '/'
        return { error: 'Session expired. Please login again.' }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return { error: errorData.message || `HTTP ${response.status}` }
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Network error' }
    }
  }

  // Doctor APIs
  async registerDoctor(doctor: {
    name: string
    specialization: string
    email: string
    password: string
    experience: number
  }) {
    return this.request<AuthResponse>('/doctors/register', {
      method: 'POST',
      body: JSON.stringify(doctor),
    })
  }

  async loginDoctor(credentials: { email: string; password: string }) {
    return this.request<AuthResponse>('/doctors/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async getDoctorsBySpecialization(specialization: string) {
    return this.request<Doctor[]>('/doctors/availability/' + specialization)
  }

  async getAllDoctors() {
    return this.request<Doctor[]>('/doctors')
  }

  async updateDoctorAvailability(id: number, availability: string) {
    return this.request<Doctor>('/doctors/availability/' + id, {
      method: 'PUT',
      body: JSON.stringify(availability),
    })
  }

  async updateDoctor(id: number, doctor: Partial<Doctor>) {
    return this.request<Doctor>('/doctors/' + id, {
      method: 'PUT',
      body: JSON.stringify(doctor),
    })
  }

  // Patient APIs
  async registerPatient(patient: {
    name: string
    email: string
    password: string
    age: number
    gender: string
    contactNo: string
  }) {
    return this.request<AuthResponse>('/patients/register', {
      method: 'POST',
      body: JSON.stringify(patient),
    })
  }

  async loginPatient(credentials: { email: string; password: string }) {
    return this.request<AuthResponse>('/patients/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async getPatientById(id: number) {
    return this.request<Patient>('/patients/' + id)
  }

  async updatePatient(id: number, patient: Partial<Patient>) {
    return this.request<Patient>('/patients/' + id, {
      method: 'PUT',
      body: JSON.stringify(patient),
    })
  }

  // Appointment APIs
  async bookAppointment(appointment: {
    patientId: number
    doctorId: number
    date: string
    time: string
    notes?: string
  }) {
    return this.request<Appointment>('/appointments/book', {
      method: 'POST',
      body: JSON.stringify(appointment),
    })
  }

  async getAllAppointments() {
    return this.request<Appointment[]>('/appointments')
  }

  async getAppointmentsByPatient(patientId: number) {
    return this.request<Appointment[]>('/appointments/patient/' + patientId)
  }

  async getAppointmentsByDoctor(doctorId: number) {
    return this.request<Appointment[]>('/appointments/doctor/' + doctorId)
  }

  async updateAppointmentStatus(id: number, status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED') {
    return this.request<Appointment>('/appointments/update/' + id + '?status=' + status, {
      method: 'PUT',
    })
  }
}

// Types
export interface AuthResponse {
  token: string
  type: string
  id: number
  email: string
  name: string
}

export interface Doctor {
  id: number
  name: string
  specialization: string
  email: string
  password: string
  availability: string
  experience: number
  hospitalName: string
  maxSlotsPerDay: number
  consultationFee: number
}

export interface Patient {
  id: number
  name: string
  email: string
  age: number
  gender: string
  contactNo: string
}

export interface Appointment {
  id: number
  patientId: number
  doctorId: number
  date: string
  time: string
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
  notes?: string
}

export const apiClient = new ApiClient(API_BASE_URL)