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
    options: RequestInit = {},
    userType?: 'PATIENT' | 'DOCTOR',
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    const maxRetries = 2

    try {
      const url = `${this.baseURL}${endpoint}`

      // Get token based on user type or current context
      let token = null
      if (userType) {
        token = userType === 'DOCTOR'
          ? localStorage.getItem('doctor_token')
          : localStorage.getItem('patient_token')
      } else {
        // Auto-detect based on current path
        const currentPath = typeof window !== 'undefined' ? window.location.pathname : ''
        if (currentPath.includes('/doctor')) {
          token = localStorage.getItem('doctor_token')
        } else {
          token = localStorage.getItem('patient_token') || localStorage.getItem('token') // fallback
        }
      }

      const headers: any = {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      }

      // Don't set Content-Type for FormData
      if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json'
      }

      const config: RequestInit = {
        headers,
        // Add timeout to prevent race conditions on fast networks
        signal: AbortSignal.timeout(10000), // 10 second timeout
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
      // Retry logic for network errors
      if (retryCount < maxRetries && (
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.message.includes('Network') || error.message.includes('fetch'))
      )) {
        console.log(`Retrying request (${retryCount + 1}/${maxRetries}): ${endpoint}`)
        // Add small delay before retry
        await new Promise(resolve => setTimeout(resolve, 500 * (retryCount + 1)))
        return this.request(endpoint, options, userType, retryCount + 1)
      }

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

  async getDoctorById(id: number) {
    return this.request<Doctor>('/doctors/' + id)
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

  async updateAppointment(id: number, appointment: Partial<Appointment>) {
    return this.request<Appointment>('/appointments/' + id, {
      method: 'PUT',
      body: JSON.stringify(appointment),
    })
  }

  // Reviews APIs
  async getReviewsByDoctor(doctorId: number) {
    return this.request<Review[]>('/reviews/doctor/' + doctorId)
  }

  async getReviewsByPatient(patientId: number) {
    return this.request<Review[]>('/reviews/patient/' + patientId)
  }

  async createReview(review: {
    patientId: number
    doctorId: number
    rating: number
    comment?: string
    createdAt?: string
  }) {
    return this.request<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(review),
    })
  }

  async updateReview(id: number, review: Partial<Review>) {
    return this.request<Review>('/reviews/' + id, {
      method: 'PUT',
      body: JSON.stringify(review),
    })
  }

  async deleteReview(id: number) {
    return this.request<void>('/reviews/' + id, {
      method: 'DELETE',
    })
  }

  async getAverageRating(doctorId: number) {
    return this.request<number>('/reviews/doctor/' + doctorId + '/rating')
  }

  async getReviewCount(doctorId: number) {
    return this.request<number>('/reviews/doctor/' + doctorId + '/count')
  }


  // Notifications APIs
  async getNotificationsByPatient(patientId: number) {
    return this.request<Notification[]>('/notifications/patient/' + patientId)
  }

  async getNotificationsByDoctor(doctorId: number) {
    return this.request<Notification[]>('/notifications/doctor/' + doctorId)
  }

  async getUnreadNotificationsByPatient(patientId: number) {
    return this.request<Notification[]>('/notifications/patient/' + patientId + '/unread')
  }

  async getUnreadNotificationsByDoctor(doctorId: number) {
    return this.request<Notification[]>('/notifications/doctor/' + doctorId + '/unread')
  }

  async getUnreadCountByPatient(patientId: number) {
    return this.request<number>('/notifications/patient/' + patientId + '/count')
  }

  async getUnreadCountByDoctor(doctorId: number) {
    return this.request<number>('/notifications/doctor/' + doctorId + '/count')
  }

  async markAllAsReadByPatient(patientId: number) {
    return this.request<void>('/notifications/patient/' + patientId + '/read-all', {
      method: 'PUT',
    })
  }

  async markAllAsReadByDoctor(doctorId: number) {
    return this.request<void>('/notifications/doctor/' + doctorId + '/read-all', {
      method: 'PUT',
    })
  }

  async markNotificationAsRead(id: number) {
    return this.request<Notification>('/notifications/' + id + '/read', {
      method: 'PUT',
    })
  }

  async createAppointmentNotification(notification: {
    patientId: number
    doctorId: number
    userType: string
    title: string
    message: string
  }) {
    const formData = new FormData()
    formData.append('patientId', notification.patientId.toString())
    formData.append('doctorId', notification.doctorId.toString())
    formData.append('userType', notification.userType)
    formData.append('title', notification.title)
    formData.append('message', notification.message)

    return this.request<Notification>('/notifications/appointment', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  async createGeneralNotification(notification: {
    patientId: number
    doctorId: number
    userType: string
    title: string
    message: string
  }) {
    const formData = new FormData()
    formData.append('patientId', notification.patientId.toString())
    formData.append('doctorId', notification.doctorId.toString())
    formData.append('userType', notification.userType)
    formData.append('title', notification.title)
    formData.append('message', notification.message)

    return this.request<Notification>('/notifications/general', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  async sendPatientAppointmentConfirmationEmail(params: {
    patientEmail: string
    patientName: string
    doctorName: string
    date: string
    time: string
  }) {
    const formData = new FormData()
    formData.append('patientEmail', params.patientEmail)
    formData.append('patientName', params.patientName)
    formData.append('doctorName', params.doctorName)
    formData.append('date', params.date)
    formData.append('time', params.time)

    return this.request<string>('/notifications/email/patient/appointment-confirmation', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  async sendDoctorAppointmentConfirmationEmail(params: {
    doctorEmail: string
    doctorName: string
    patientName: string
    date: string
    time: string
  }) {
    const formData = new FormData()
    formData.append('doctorEmail', params.doctorEmail)
    formData.append('doctorName', params.doctorName)
    formData.append('patientName', params.patientName)
    formData.append('date', params.date)
    formData.append('time', params.time)

    return this.request<string>('/notifications/email/doctor/appointment-confirmation', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  async sendPatientAppointmentCancellationEmail(params: {
    patientEmail: string
    patientName: string
    doctorName: string
    date: string
    time: string
  }) {
    const formData = new FormData()
    formData.append('patientEmail', params.patientEmail)
    formData.append('patientName', params.patientName)
    formData.append('doctorName', params.doctorName)
    formData.append('date', params.date)
    formData.append('time', params.time)

    return this.request<string>('/notifications/email/patient/appointment-cancellation', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }


  async sendGeneralEmail(params: {
    recipientEmail: string
    subject: string
    message: string
  }) {
    const formData = new FormData()
    formData.append('recipientEmail', params.recipientEmail)
    formData.append('subject', params.subject)
    formData.append('message', params.message)

    return this.request<string>('/notifications/email/general', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  // AI Assistance APIs
  async aiDoctorConsultation(consultationData: {
    symptoms: string
    medicalHistory?: string
    age?: number
    gender?: string
    additionalInfo?: string
  }) {
    return this.request<{
      response: string
      diagnosis?: string
      recommendations?: string
      suggestedDoctors?: string
      appointments?: string
      requiresAction?: boolean
      actionType?: string
    }>('/api/ai/consult', {
      method: 'POST',
      body: JSON.stringify(consultationData),
    })
  }

  async aiGeneralAssistance(assistanceData: {
    query: string
    userId?: string
    context?: string
  }) {
    return this.request<{
      response: string
      diagnosis?: string
      recommendations?: string
      suggestedDoctors?: string
      appointments?: string
      requiresAction?: boolean
      actionType?: string
    }>('/api/ai/assist', {
      method: 'POST',
      body: JSON.stringify(assistanceData),
    })
  }

  // Video Call APIs
  async createVideoCall(params: {
    appointmentId: number
    doctorId: number
    patientId: number
  }) {
    const queryParams = new URLSearchParams({
      appointmentId: params.appointmentId.toString(),
      doctorId: params.doctorId.toString(),
      patientId: params.patientId.toString(),
    })

    // Handle plain text response for video call creation
    try {
      const url = `${this.baseURL}/video-calls/create?${queryParams}`

      // Get token based on current path (doctor creating call)
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : ''
      const token = currentPath.includes('/doctor')
        ? localStorage.getItem('doctor_token')
        : localStorage.getItem('patient_token') || localStorage.getItem('token')

      const headers: any = {
        ...(token && { Authorization: `Bearer ${token}` }),
      }

      const config: RequestInit = {
        method: 'POST',
        headers,
      }

      const response = await fetch(url, config)

      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userType')
        localStorage.removeItem('userName')
        window.location.href = '/'
        return { error: 'Session expired. Please login again.' }
      }

      if (!response.ok) {
        const errorData = await response.text().catch(() => '')
        return { error: errorData || `HTTP ${response.status}` }
      }

      // Handle plain text response
      const data = await response.text()
      return { data }
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Network error' }
    }
  }

  async getVideoCall(videoCallId: string) {
    return this.request<VideoCall>('/video-calls/' + videoCallId)
  }

  async getVideoCallByAppointment(appointmentId: number) {
    return this.request<VideoCall>('/video-calls/appointment/' + appointmentId)
  }

  // E-Prescription APIs
  async createEPrescription(prescription: {
    appointmentId: number
    doctorId: number
    patientId: number
    diagnosis?: string
    medications: Array<{
      medicationName: string
      dosage?: string
      frequency?: string
      duration?: string
      instructions?: string
    }>
    instructions?: string
    notes?: string
  }) {
    return this.request<EPrescription>('/e-prescriptions', {
      method: 'POST',
      body: JSON.stringify(prescription),
    })
  }

  async getEPrescriptionById(id: number) {
    return this.request<EPrescription>('/e-prescriptions/' + id)
  }

  async getEPrescriptionsByAppointment(appointmentId: number) {
    return this.request<EPrescription[]>('/e-prescriptions/appointment/' + appointmentId)
  }

  async getEPrescriptionsByDoctor(doctorId: number) {
    return this.request<EPrescription[]>('/e-prescriptions/doctor/' + doctorId)
  }

  async getEPrescriptionsByPatient(patientId: number) {
    return this.request<EPrescription[]>('/e-prescriptions/patient/' + patientId)
  }

  async updateEPrescription(id: number, prescription: Partial<EPrescription>) {
    return this.request<EPrescription>('/e-prescriptions/' + id, {
      method: 'PUT',
      body: JSON.stringify(prescription),
    })
  }

  async updateEPrescriptionStatus(id: number, status: EPrescription['status']) {
    return this.request<EPrescription>('/e-prescriptions/' + id + '/status?status=' + status, {
      method: 'PUT',
    })
  }

  async updateVideoCallStatus(videoCallId: string, status: string) {
    return this.request<VideoCall>('/video-calls/' + videoCallId + '/status?status=' + status, {
      method: 'PUT',
    })
  }

  async startVideoCall(videoCallId: string) {
    return this.request<VideoCall>('/video-calls/' + videoCallId + '/start', {
      method: 'PUT',
    })
  }

  async endVideoCall(videoCallId: string) {
    return this.request<VideoCall>('/video-calls/' + videoCallId + '/end', {
      method: 'PUT',
    })
  }

  async sendPatientAppointmentCompletionEmail(params: {
    patientEmail: string
    patientName: string
    doctorName: string
    date: string
    time: string
  }) {
    const formData = new FormData()
    formData.append('patientEmail', params.patientEmail)
    formData.append('patientName', params.patientName)
    formData.append('doctorName', params.doctorName)
    formData.append('date', params.date)
    formData.append('time', params.time)

    return this.request<string>('/notifications/email/patient/appointment-completion', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  // Medical Details APIs
  async getMedicalDetailsByPatient(patientId: number) {
    return this.request<MedicalDetails>('/medical-details/patient/' + patientId)
  }

  async createMedicalDetails(medicalDetails: {
    patientId: number
    bloodGroup?: string
    allergies?: string
    medicalHistory?: string
    height?: number
    weight?: number
    emergencyContact?: string
    emergencyPhone?: string
    chronicConditions?: string
    currentMedications?: string
    insuranceProvider?: string
    insuranceNumber?: string
  }) {
    return this.request<MedicalDetails>('/medical-details', {
      method: 'POST',
      body: JSON.stringify(medicalDetails),
    })
  }

  async updateMedicalDetails(id: number, medicalDetails: Partial<MedicalDetails>) {
    return this.request<MedicalDetails>('/medical-details/' + id, {
      method: 'PUT',
      body: JSON.stringify(medicalDetails),
    })
  }

  async deleteMedicalDetails(id: number) {
    return this.request<void>('/medical-details/' + id, {
      method: 'DELETE',
    })
  }

  // Payment APIs
  async createPaymentIntent(patientId: number, doctorId: number, amount: number) {
    const formData = new FormData()
    formData.append('patientId', patientId.toString())
    formData.append('doctorId', doctorId.toString())
    formData.append('amount', amount.toString())

    return this.request<Payment>('/payments/create-intent', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    })
  }

  async confirmPayment(paymentIntentId: string) {
    return this.request<Payment>('/payments/confirm/' + paymentIntentId, {
      method: 'POST',
    })
  }

  async getPaymentsByPatient(patientId: number) {
    return this.request<Payment[]>('/payments/patient/' + patientId)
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
  videoCallId?: string
}

export interface Review {
  id: number
  patientId: number
  doctorId: number
  rating: number
  comment?: string
  createdAt: string
}

export interface Notification {
  id: number
  patientId: number
  doctorId: number
  userType: 'PATIENT' | 'DOCTOR'
  type: 'APPOINTMENT' | 'REMINDER' | 'GENERAL'
  title: string
  message: string
  status: 'SENT' | 'READ' | 'UNREAD'
  createdAt: string
  sentAt?: string
  readAt?: string
}

export interface MedicalDetails {
  id: number
  patientId: number
  bloodGroup?: string
  allergies?: string
  medicalHistory?: string
  height?: number
  weight?: number
  emergencyContact?: string
  emergencyPhone?: string
  chronicConditions?: string
  currentMedications?: string
  insuranceProvider?: string
  insuranceNumber?: string
}

export interface Payment {
  id: number
  patientId: number
  doctorId: number
  amount: number
  currency: string
  status: string
  stripePaymentIntentId?: string
  clientSecret?: string
  stripeChargeId?: string
  createdAt: string
  updatedAt?: string
}

export interface VideoCall {
  id: number
  videoCallId: string
  appointmentId: number
  doctorId: number
  patientId: number
  status: 'scheduled' | 'ongoing' | 'completed'
  createdAt: string
  updatedAt: string
}

export interface EPrescription {
  id: number
  appointmentId: number
  doctorId: number
  patientId: number
  prescriptionDate: string
  diagnosis?: string
  medications: Array<{
    medicationName: string
    dosage?: string
    frequency?: string
    duration?: string
    instructions?: string
  }>
  instructions?: string
  notes?: string
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'
  createdAt: string
  updatedAt?: string
}

export const apiClient = new ApiClient(API_BASE_URL)