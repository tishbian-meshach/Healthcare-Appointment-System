'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, User, MapPin, Phone, CheckCircle, XCircle, FileText, Video, Calendar } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { apiClient, Appointment as ApiAppointment, MedicalDetails, EPrescription } from '@/lib/api'
import { doctorAuth } from '@/lib/auth'
import VideoCallModal from '../video-call-modal'
import EPrescriptionForm from './e-prescription-form'
import EPrescriptionView from './e-prescription-view'

interface Appointment {
    id: string
    patientId: number
    patientName: string
    patientPhone: string
    date: string
    time: string
    status: 'upcoming' | 'completed' | 'cancelled'
    reason: string
    notes?: string
    videoCallId?: string
}

interface Patient {
  id: number
  name: string
  email: string
  contactNo: string
}

// Mock appointments data
const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    patientId: 1,
    patientName: 'John Smith',
    patientPhone: '+1 (555) 123-4567',
    date: '2025-11-15',
    time: '09:00 AM',
    status: 'upcoming',
    reason: 'Chest pain check-up',
    notes: 'Patient mentioned family history of heart disease'
  },
  {
    id: '2',
    patientId: 2,
    patientName: 'Sarah Davis',
    patientPhone: '+1 (555) 234-5678',
    date: '2025-11-15',
    time: '10:30 AM',
    status: 'upcoming',
    reason: 'Routine cardiac check',
    notes: 'Previous ECG normal, routine follow-up'
  },
  {
    id: '3',
    patientId: 3,
    patientName: 'Michael Brown',
    patientPhone: '+1 (555) 345-6789',
    date: '2025-11-14',
    time: '02:00 PM',
    status: 'completed',
    reason: 'Post-surgery follow-up',
  },
  {
    id: '4',
    patientId: 4,
    patientName: 'Emily Wilson',
    patientPhone: '+1 (555) 456-7890',
    date: '2025-11-13',
    time: '11:00 AM',
    status: 'cancelled',
    reason: 'Blood pressure monitoring',
  },
]

interface AppointmentsViewProps {
  viewType: 'upcoming' | 'completed' | 'cancelled'
}

export default function AppointmentsView({ viewType }: AppointmentsViewProps) {
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
    const [medicalDetailsAppointment, setMedicalDetailsAppointment] = useState<Appointment | null>(null)
    const [medicalDetails, setMedicalDetails] = useState<MedicalDetails | null>(null)
    const [medicalDetailsLoading, setMedicalDetailsLoading] = useState(false)
    const [showMedicalDetailsDialog, setShowMedicalDetailsDialog] = useState(false)
    const [videoCallAppointment, setVideoCallAppointment] = useState<Appointment | null>(null)
    const [startingVideoCall, setStartingVideoCall] = useState<string | null>(null)
    const [showEPrescriptionForm, setShowEPrescriptionForm] = useState(false)
    const [ePrescriptionAppointment, setEPrescriptionAppointment] = useState<Appointment | null>(null)
    const [showEPrescriptionView, setShowEPrescriptionView] = useState(false)
    const [viewingEPrescriptionAppointment, setViewingEPrescriptionAppointment] = useState<Appointment | null>(null)
    const [editingPrescription, setEditingPrescription] = useState<EPrescription | null>(null)
    const [appointments, setAppointments] = useState<Appointment[]>([])
    const [loading, setLoading] = useState(true)
    const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'tomorrow' | 'specific'>('all')
    const [selectedDate, setSelectedDate] = useState('')

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const userId = doctorAuth.getUserId()
        if (!userId) return

        const response = await apiClient.getAppointmentsByDoctor(parseInt(userId))
        if (response.data) {
          // Transform API appointments to component format
          const transformedAppointments: Appointment[] = await Promise.all(
            response.data.map(async (apiApt: ApiAppointment) => {
              // Fetch patient details
              const patientResponse = await apiClient.getPatientById(apiApt.patientId)
              const patient = patientResponse.data

              return {
               id: apiApt.id.toString(),
               patientId: apiApt.patientId,
               patientName: patient?.name || 'Unknown Patient',
               patientPhone: patient?.contactNo || 'N/A',
               date: apiApt.date,
               time: apiApt.time,
               status: apiApt.status === 'SCHEDULED' ? 'upcoming' :
                       apiApt.status === 'COMPLETED' ? 'completed' :
                       apiApt.status === 'CANCELLED' ? 'cancelled' : 'upcoming',
               reason: 'Medical Consultation', // Mock reason since backend doesn't have it
               notes: apiApt.notes,
               videoCallId: apiApt.videoCallId
             }
            })
           )
           // Sort appointments by date and time (oldest first)
           const sortedAppointments = transformedAppointments.sort((a, b) => {
             const dateTimeA = new Date(`${a.date}T${a.time}`)
             const dateTimeB = new Date(`${b.date}T${b.time}`)
             return dateTimeA.getTime() - dateTimeB.getTime()
           })
           setAppointments(sortedAppointments)
        } else {
          // No appointments found, set empty array
          setAppointments([])
        }
      } catch (error) {
        console.error('Failed to fetch appointments:', error)
        // Fallback to mock data if API fails
        setAppointments(MOCK_APPOINTMENTS)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [])

  const handleViewMedicalDetails = async (appointment: Appointment) => {
    setMedicalDetailsAppointment(appointment)
    setMedicalDetailsLoading(true)
    setShowMedicalDetailsDialog(true)
    try {
      const response = await apiClient.getMedicalDetailsByPatient(appointment.patientId)
      if (response.data) {
        setMedicalDetails(response.data)
      } else {
        setMedicalDetails(null)
      }
    } catch (error) {
      console.error('Failed to fetch medical details:', error)
      setMedicalDetails(null)
    } finally {
      setMedicalDetailsLoading(false)
    }
  }

  const filteredAppointments = appointments.filter(apt => {
    if (apt.status !== viewType) return false

    if (viewType === 'upcoming') {
      const appointmentDate = new Date(apt.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      switch (dateFilter) {
        case 'today':
          return appointmentDate.toDateString() === today.toDateString()
        case 'tomorrow':
          const tomorrow = new Date(today)
          tomorrow.setDate(tomorrow.getDate() + 1)
          return appointmentDate.toDateString() === tomorrow.toDateString()
        case 'specific':
          return selectedDate ? appointmentDate.toDateString() === new Date(selectedDate).toDateString() : true
        case 'all':
        default:
          return true
      }
    }

    return true
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-50 text-primary border-primary/20'
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'cancelled':
        return 'bg-red-50 text-destructive border-destructive/20'
      default:
        return 'bg-secondary text-foreground'
    }
  }

  if (loading) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">Loading appointments...</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Date Filters for Upcoming Appointments */}
      {viewType === 'upcoming' && (
        <Card className="p-4">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-muted-foreground mr-2">Filter by date:</span>
            <Button
              size="sm"
              variant={dateFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setDateFilter('all')}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={dateFilter === 'today' ? 'default' : 'outline'}
              onClick={() => setDateFilter('today')}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant={dateFilter === 'tomorrow' ? 'default' : 'outline'}
              onClick={() => setDateFilter('tomorrow')}
            >
              Tomorrow
            </Button>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={dateFilter === 'specific' ? 'default' : 'outline'}
                onClick={() => setDateFilter('specific')}
              >
                <Calendar className="w-4 h-4 mr-1" />
                Specific Date
              </Button>
              {dateFilter === 'specific' && (
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-auto"
                />
              )}
            </div>
          </div>
        </Card>
      )}

      {filteredAppointments.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No {viewType} appointments</p>
        </Card>
      ) : (
        filteredAppointments.map(appointment => (
        <Card
          key={appointment.id}
          className="p-6 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setSelectedAppointment(appointment)}
        >
          <div className="flex items-start justify-between gap-4">
            {/* Left Content */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{appointment.patientName}</h3>
                  <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span>{appointment.patientPhone}</span>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleViewMedicalDetails(appointment)
                    }}
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Medical Details
                  </Button>

                  {/* Video Call Button for Upcoming Appointments */}
                  {appointment.status === 'upcoming' && (
                    <Button
                      size="sm"
                      className="gap-2 bg-green-600 hover:bg-green-700"
                      disabled={startingVideoCall === appointment.id}
                      onClick={async (e) => {
                        e.stopPropagation()
                        setStartingVideoCall(appointment.id)
                        try {
                          // Send notification to patient about video call FIRST
                          console.log('Sending video call notification...')
                          const patientResponse = await apiClient.getPatientById(appointment.patientId)
                          const patient = patientResponse.data

                          if (patient) {
                            console.log('Patient found:', patient.email)
                            const emailResponse = await apiClient.sendGeneralEmail({
                              recipientEmail: patient.email,
                              subject: 'Video Call Started',
                              message: `Your doctor has started a video call for your appointment on ${new Date(appointment.date).toLocaleDateString()}. Please join the call from your appointment dashboard.`
                            })
                            console.log('Video call email sent successfully:', emailResponse)
                          } else {
                            console.log('Patient not found')
                          }

                          // Now handle video call creation/setup
                          let videoCallId = appointment.videoCallId

                          if (!videoCallId) {
                            // Create video call for this appointment
                            const doctorId = doctorAuth.getUserId()
                            if (doctorId) {
                              const createResponse = await apiClient.createVideoCall({
                                appointmentId: parseInt(appointment.id),
                                doctorId: parseInt(doctorId),
                                patientId: appointment.patientId
                              })

                              if (createResponse.data) {
                                videoCallId = createResponse.data
                                console.log('Created video call with ID:', videoCallId)

                                // Update appointment with videoCallId
                                await apiClient.updateAppointment(parseInt(appointment.id), {
                                  videoCallId: videoCallId
                                })
                              } else {
                                alert('Failed to create video call: ' + (createResponse.error || 'Unknown error'))
                                setStartingVideoCall(null)
                                return
                              }
                            }
                          }

                          // Open video call modal AFTER notification is sent
                          const updatedAppointment = { ...appointment, videoCallId }
                          setVideoCallAppointment(updatedAppointment)
                        } catch (error) {
                          console.error('Failed to start video call:', error)
                          alert('Failed to start video call. Please try again.')
                        } finally {
                          setStartingVideoCall(null)
                        }
                      }}
                    >
                      {startingVideoCall === appointment.id ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <Video className="w-4 h-4" />
                          Start Video Call
                        </>
                      )}
                    </Button>
                  )}

                  {/* E-Prescription Buttons for Upcoming Appointments */}
                  {appointment.status === 'upcoming' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={async (e) => {
                          e.stopPropagation()
                          try {
                            // Check if prescription already exists
                            const prescriptionResponse = await apiClient.getEPrescriptionsByAppointment(parseInt(appointment.id))
                            if (prescriptionResponse.data && prescriptionResponse.data.length > 0) {
                              // Show view with edit option
                              setViewingEPrescriptionAppointment(appointment)
                              setShowEPrescriptionView(true)
                            } else {
                              // Show create form
                              setEPrescriptionAppointment(appointment)
                              setShowEPrescriptionForm(true)
                            }
                          } catch (error) {
                            console.error('Failed to check prescription:', error)
                            // Default to create form
                            setEPrescriptionAppointment(appointment)
                            setShowEPrescriptionForm(true)
                          }
                        }}
                      >
                        <FileText className="w-4 h-4" />
                        E-Prescription
                      </Button>
                    </div>
                  )}

                  {/* E-Prescription View Button for Completed Appointments */}
                  {appointment.status === 'completed' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2"
                      onClick={(e) => {
                        e.stopPropagation()
                        setViewingEPrescriptionAppointment(appointment)
                        setShowEPrescriptionView(true)
                      }}
                    >
                      <FileText className="w-4 h-4" />
                      View E-Prescription
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Status Badge */}
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(appointment.status)}`}>
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
            </div>
          </div>

          {/* Action Buttons */}
          {appointment.status === 'upcoming' && (
            <div className="mt-4 flex gap-2 pt-4 border-t border-border">
              <Button
                size="sm"
                variant="default"
                className="flex-1 gap-2"
                onClick={async (e) => {
                  e.stopPropagation()
                  try {
                    // Check if e-prescription exists for this appointment
                    const prescriptionResponse = await apiClient.getEPrescriptionsByAppointment(parseInt(appointment.id))
                    const hasPrescription = prescriptionResponse.data && prescriptionResponse.data.length > 0

                    if (!hasPrescription) {
                      const confirmWithoutPrescription = confirm(
                        'No e-prescription has been created for this appointment. Are you sure you want to mark it as completed? You can still create an e-prescription later if needed.'
                      )
                      if (!confirmWithoutPrescription) {
                        return
                      }
                    }

                    const response = await apiClient.updateAppointmentStatus(parseInt(appointment.id), 'COMPLETED')
                    if (response.data) {
                      // Send notification to patient
                      try {
                        const doctorId = doctorAuth.getUserId()
                        if (doctorId) {
                          // Get patient details
                          const patientResponse = await apiClient.getPatientById(response.data.patientId)
                          const patient = patientResponse.data

                          // Get doctor details
                          const doctorResponse = await apiClient.getDoctorById(parseInt(doctorId))
                          const doctor = doctorResponse.data

                          if (patient && doctor) {
                            const formattedDate = new Date(appointment.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })

                            // Create notification for patient
                            await apiClient.createAppointmentNotification({
                              patientId: patient.id,
                              doctorId: parseInt(doctorId),
                              userType: 'PATIENT',
                              title: 'Appointment Completed',
                              message: `Your appointment with Dr. ${doctor.name} on ${formattedDate} at ${appointment.time} has been marked as completed.`
                            })
                          }
                        }
                      } catch (notificationError) {
                        console.error('Failed to send completion notification:', notificationError)
                      }

                      // Refresh appointments
                      window.location.reload()
                    } else {
                      alert(response.error || 'Failed to update appointment')
                    }
                  } catch (error) {
                    console.error('Failed to update appointment:', error)
                    alert('Failed to update appointment')
                  }
                }}
              >
                <CheckCircle className="w-4 h-4" />
                Mark Complete
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-2"
                onClick={async (e) => {
                  e.stopPropagation()
                  try {
                    const response = await apiClient.updateAppointmentStatus(parseInt(appointment.id), 'CANCELLED')
                    if (response.data) {
                      // Send notification and email to patient
                      try {
                        const doctorId = doctorAuth.getUserId()
                        if (doctorId) {
                          // Get patient details
                          const patientResponse = await apiClient.getPatientById(response.data.patientId)
                          const patient = patientResponse.data

                          // Get doctor details
                          const doctorResponse = await apiClient.getDoctorById(parseInt(doctorId))
                          const doctor = doctorResponse.data

                          if (patient && doctor) {
                            const formattedDate = new Date(appointment.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })

                            // Create notification for patient
                            await apiClient.createAppointmentNotification({
                              patientId: patient.id,
                              doctorId: parseInt(doctorId),
                              userType: 'PATIENT',
                              title: 'Appointment Cancelled',
                              message: `Your appointment with Dr. ${doctor.name} on ${formattedDate} at ${appointment.time} has been cancelled.`
                            })

                            // Send cancellation email to patient
                            await apiClient.sendPatientAppointmentCancellationEmail({
                              patientEmail: patient.email,
                              patientName: patient.name,
                              doctorName: doctor.name,
                              date: formattedDate,
                              time: appointment.time
                            })
                          }
                        }
                      } catch (notificationError) {
                        console.error('Failed to send cancellation notification:', notificationError)
                      }

                      // Refresh appointments
                      window.location.reload()
                    } else {
                      alert(response.error || 'Failed to cancel appointment')
                    }
                  } catch (error) {
                    console.error('Failed to cancel appointment:', error)
                    alert('Failed to cancel appointment')
                  }
                }}
              >
                <XCircle className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          )}
        </Card>
      ))
      )}

      {/* Video Call Modal */}
      {videoCallAppointment && (
        <VideoCallModal
          videoCallId={videoCallAppointment.videoCallId || ''}
          onClose={() => setVideoCallAppointment(null)}
          participantName={videoCallAppointment.patientName}
          isDoctor={true}
        />
      )}

      {/* Medical Details Dialog */}
      <Dialog open={showMedicalDetailsDialog} onOpenChange={setShowMedicalDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Medical Details - {medicalDetailsAppointment?.patientName}</DialogTitle>
          </DialogHeader>
          {medicalDetailsLoading ? (
            <p className="text-center text-muted-foreground">Loading medical details...</p>
          ) : medicalDetails ? (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Blood Group</label>
                  <p className="text-foreground">{medicalDetails.bloodGroup || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <p className="text-foreground">{medicalDetails.height ? `${medicalDetails.height} cm` : 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Weight</label>
                  <p className="text-foreground">{medicalDetails.weight ? `${medicalDetails.weight} kg` : 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Emergency Contact</label>
                  <p className="text-foreground">{medicalDetails.emergencyContact || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Emergency Phone</label>
                  <p className="text-foreground">{medicalDetails.emergencyPhone || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Insurance Provider</label>
                  <p className="text-foreground">{medicalDetails.insuranceProvider || 'Not specified'}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Allergies</label>
                <p className="text-foreground">{medicalDetails.allergies || 'None specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Medical History</label>
                <p className="text-foreground">{medicalDetails.medicalHistory || 'None specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Chronic Conditions</label>
                <p className="text-foreground">{medicalDetails.chronicConditions || 'None specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Current Medications</label>
                <p className="text-foreground">{medicalDetails.currentMedications || 'None specified'}</p>
              </div>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No medical details available for this patient.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6 space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Appointment Details</h2>
            
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Patient</p>
                <p className="font-semibold text-foreground">{selectedAppointment.patientName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Contact</p>
                <p className="font-semibold text-foreground">{selectedAppointment.patientPhone}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Date & Time</p>
                <p className="font-semibold text-foreground">
                  {new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Reason for Visit</p>
                <p className="font-semibold text-foreground">{selectedAppointment.reason}</p>
              </div>
              {selectedAppointment.notes && (
                <div>
                  <p className="text-muted-foreground">Notes</p>
                  <p className="font-semibold text-foreground">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setSelectedAppointment(null)}
            >
              Close
            </Button>
          </Card>
        </div>
      )}

      {/* E-Prescription Form Modal */}
      {showEPrescriptionForm && ePrescriptionAppointment && (
        <EPrescriptionForm
          appointmentId={parseInt(ePrescriptionAppointment.id)}
          doctorId={parseInt(doctorAuth.getUserId() || '0')}
          patientId={ePrescriptionAppointment.patientId}
          onClose={() => {
            setShowEPrescriptionForm(false)
            setEPrescriptionAppointment(null)
            setEditingPrescription(null)
          }}
          onSuccess={() => {
            setShowEPrescriptionForm(false)
            setEPrescriptionAppointment(null)
            setEditingPrescription(null)
            // Refresh appointments to show updated data
            window.location.reload()
          }}
          existingPrescription={editingPrescription || undefined}
          isEditing={!!editingPrescription}
        />
      )}

      {/* E-Prescription View Modal */}
      {showEPrescriptionView && viewingEPrescriptionAppointment && (
        <EPrescriptionView
          appointmentId={parseInt(viewingEPrescriptionAppointment.id)}
          onClose={() => {
            setShowEPrescriptionView(false)
            setViewingEPrescriptionAppointment(null)
          }}
          onEdit={(prescription) => {
            setEditingPrescription(prescription)
            setEPrescriptionAppointment(viewingEPrescriptionAppointment)
            setShowEPrescriptionView(false)
            setShowEPrescriptionForm(true)
          }}
          canEdit={viewingEPrescriptionAppointment.status === 'upcoming'}
        />
      )}
    </div>
  )
}
