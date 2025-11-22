'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Clock, User, MapPin, Phone, CheckCircle, XCircle, Star, MessageSquare, X, Video, FileText } from 'lucide-react'
import { apiClient, Appointment, Review, EPrescription } from '@/lib/api'
import { patientAuth } from '@/lib/auth'
import VideoCallModal from '../video-call-modal'
import EPrescriptionView from './e-prescription-view'

interface PatientAppointmentsViewProps {
  viewType?: 'scheduled' | 'completed' | 'cancelled'
}

export default function PatientAppointmentsView({ viewType = 'scheduled' }: PatientAppointmentsViewProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewingAppointment, setReviewingAppointment] = useState<Appointment | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [doctorName, setDoctorName] = useState<string>('')
  const [doctorNames, setDoctorNames] = useState<Record<number, string>>({})
  const [doctorDetails, setDoctorDetails] = useState<Record<number, { name: string; hospitalName: string }>>({})
  const [patientReviews, setPatientReviews] = useState<Record<number, Review>>({})
  const [videoCallAppointment, setVideoCallAppointment] = useState<Appointment | null>(null)
  const [viewingPrescriptionAppointment, setViewingPrescriptionAppointment] = useState<Appointment | null>(null)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const userId = patientAuth.getUserId()
        if (!userId) return

        const response = await apiClient.getAppointmentsByPatient(parseInt(userId))
        if (response.data) {
          // Sort appointments by date and time (oldest first)
          const sortedAppointments = response.data.sort((a, b) => {
            const dateTimeA = new Date(`${a.date}T${a.time}`)
            const dateTimeB = new Date(`${b.date}T${b.time}`)
            return dateTimeA.getTime() - dateTimeB.getTime()
          })
          setAppointments(sortedAppointments)

          // Fetch doctor details for all appointments
          const doctorIds = [...new Set(response.data.map(apt => apt.doctorId))]
          const doctorNamesMap: Record<number, string> = {}
          const doctorDetailsMap: Record<number, { name: string; hospitalName: string }> = {}

          await Promise.all(
            doctorIds.map(async (doctorId) => {
              try {
                const doctorResponse = await apiClient.getDoctorById(doctorId)
                if (doctorResponse.data) {
                  doctorNamesMap[doctorId] = doctorResponse.data.name
                  doctorDetailsMap[doctorId] = {
                    name: doctorResponse.data.name,
                    hospitalName: doctorResponse.data.hospitalName || 'Medical Center'
                  }
                }
              } catch (error) {
                console.error(`Failed to fetch doctor ${doctorId}:`, error)
                doctorNamesMap[doctorId] = 'Doctor'
                doctorDetailsMap[doctorId] = { name: 'Doctor', hospitalName: 'Medical Center' }
              }
            })
          )

          setDoctorNames(doctorNamesMap)
          setDoctorDetails(doctorDetailsMap)

          // Fetch patient's reviews
          try {
            const reviewsResponse = await apiClient.getReviewsByPatient(parseInt(userId))
            if (reviewsResponse.data) {
              // Create a map of doctorId -> review for quick lookup
              const reviewsMap: Record<number, Review> = {}
              reviewsResponse.data.forEach(review => {
                reviewsMap[review.doctorId] = review
              })
              setPatientReviews(reviewsMap)
            }
          } catch (error) {
            console.error('Failed to fetch patient reviews:', error)
          }
        }
      } catch (error) {
        console.error('Failed to fetch appointments:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [])

  // Fetch doctor name when reviewing appointment changes
  useEffect(() => {
    const fetchDoctorName = async () => {
      if (reviewingAppointment) {
        try {
          const response = await apiClient.getDoctorById(reviewingAppointment.doctorId)
          if (response.data) {
            setDoctorName(response.data.name)
          }
        } catch (error) {
          console.error('Failed to fetch doctor name:', error)
          setDoctorName('Doctor')
        }
      }
    }

    fetchDoctorName()
  }, [reviewingAppointment])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-50 text-primary border-primary/20'
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'CANCELLED':
        return 'bg-red-50 text-destructive border-destructive/20'
      default:
        return 'bg-secondary text-foreground'
    }
  }

  const handleSubmitReview = async () => {
    if (!reviewingAppointment) return

    setSubmittingReview(true)
    try {
      const userId = patientAuth.getUserId()
      if (!userId) return

      const response = await apiClient.createReview({
        patientId: parseInt(userId),
        doctorId: reviewingAppointment.doctorId,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
        createdAt: new Date().toISOString(),
      })

      if (response.data) {
        // Add the new review to the patient reviews map
        setPatientReviews(prev => ({
          ...prev,
          [reviewingAppointment.doctorId]: response.data!
        }))
        alert('Review submitted successfully!')
        setReviewingAppointment(null)
        setReviewRating(5)
        setReviewComment('')
      }
    } catch (error) {
      console.error('Failed to submit review:', error)
      alert('Failed to submit review. Please try again.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-6 h-6 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive ? () => onRatingChange?.(star) : undefined}
          />
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">Loading your appointments...</p>
      </Card>
    )
  }

  if (appointments.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">No appointments found</p>
      </Card>
    )
  }

  // Filter appointments by status
  const filteredAppointments = appointments.filter(apt => {
    switch (viewType) {
      case 'scheduled':
        return apt.status === 'SCHEDULED'
      case 'completed':
        return apt.status === 'COMPLETED'
      case 'cancelled':
        return apt.status === 'CANCELLED'
      default:
        return true
    }
  })

  return (
    <>
      {/* Video Call Modal */}
      {videoCallAppointment && (
        <VideoCallModal
          videoCallId={videoCallAppointment.videoCallId || ''}
          onClose={() => setVideoCallAppointment(null)}
          participantName={doctorNames[videoCallAppointment.doctorId] || 'Doctor'}
          isDoctor={false}
        />
      )}

      {/* Review Modal */}
      {reviewingAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Write Review</h2>
                <p className="text-muted-foreground">for {doctorName}</p>
              </div>
              <button
                onClick={() => {
                  setReviewingAppointment(null)
                  setReviewRating(5)
                  setReviewComment('')
                  setDoctorName('')
                }}
                className="p-1 hover:bg-secondary rounded transition-colors"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Rating</label>
                <div className="mt-2">
                  {renderStars(reviewRating, true, setReviewRating)}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Comment (Optional)</label>
                <Textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="mt-2"
                  rows={3}
                />
              </div>

              {/* Doctor Info */}
              <div className="bg-secondary/50 rounded p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Doctor</span>
                  <span className="font-semibold text-foreground">{doctorName}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => {
                setReviewingAppointment(null)
                setReviewRating(5)
                setReviewComment('')
                setDoctorName('')
              }}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* E-Prescription View Modal */}
      {viewingPrescriptionAppointment && (
        <EPrescriptionView
          appointmentId={viewingPrescriptionAppointment.id}
          onClose={() => setViewingPrescriptionAppointment(null)}
        />
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6 space-y-4">
            <h2 className="text-2xl font-bold text-foreground">Appointment Details</h2>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Doctor</p>
                <p className="font-semibold text-foreground">{doctorDetails[selectedAppointment.doctorId]?.name || 'Doctor'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Clinic</p>
                <p className="font-semibold text-foreground">{doctorDetails[selectedAppointment.doctorId]?.hospitalName || 'Medical Center'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Date & Time</p>
                <p className="font-semibold text-foreground">
                  {new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <p className="font-semibold text-foreground">{selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1).toLowerCase()}</p>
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

      <div className="space-y-4">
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
                      <h3 className="font-semibold text-foreground">{doctorDetails[appointment.doctorId]?.name || 'Doctor'}</h3>
                      <p className="text-sm text-muted-foreground">{doctorDetails[appointment.doctorId]?.hospitalName || 'Medical Center'}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4 flex-shrink-0" />
                      <span>{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</span>
                    </div>
                    <div className="flex justify-end gap-2">
                      {/* Video Call Button for Scheduled Appointments with active video calls */}
                      {appointment.status === 'SCHEDULED' && appointment.videoCallId && (
                        <Button
                          size="sm"
                          className="gap-2 bg-green-600 hover:bg-green-700"
                          onClick={(e) => {
                            e.stopPropagation()
                            setVideoCallAppointment(appointment)
                          }}
                        >
                          <Video className="w-4 h-4" />
                          Join Video Call
                        </Button>
                      )}

                      {/* E-Prescription Button for Appointments with Prescriptions */}
                      {appointment.status === 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewingPrescriptionAppointment(appointment)
                          }}
                        >
                          <FileText className="w-4 h-4" />
                          View E-Prescription
                        </Button>
                      )}

                      {/* E-Prescription Button for Scheduled Appointments with Prescriptions */}
                      {appointment.status === 'SCHEDULED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewingPrescriptionAppointment(appointment)
                          }}
                        >
                          <FileText className="w-4 h-4" />
                          View E-Prescription
                        </Button>
                      )}
                    </div>
                  </div>

                  {appointment.notes && (
                    <div className="bg-secondary/50 rounded p-3">
                      <p className="text-sm text-muted-foreground">Notes: {appointment.notes}</p>
                    </div>
                  )}

                  {/* Review Section for Completed Appointments - UPDATED UI */}
                  {appointment.status === 'COMPLETED' && (
                    <div className="pt-2" onClick={(e) => e.stopPropagation()}>
                      {patientReviews[appointment.doctorId] ? (
                         <div className="mt-4 pt-4 border-t border-border/40">
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                        <User className="w-4 h-4 text-gray-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">Your Review</p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(patientReviews[appointment.doctorId].createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                     <span className="font-bold text-sm">{patientReviews[appointment.doctorId].rating}.0</span>
                                     <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`w-4 h-4 ${
                                                    star <= patientReviews[appointment.doctorId].rating
                                                    ? 'fill-yellow-400 text-yellow-400' // Matching image style
                                                    : 'text-gray-200'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {patientReviews[appointment.doctorId].comment && (
                                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                                    {patientReviews[appointment.doctorId].comment}
                                </p>
                            )}
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 w-full sm:w-auto gap-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            console.log('Write review clicked for appointment:', appointment.id)
                            setReviewingAppointment(appointment)
                          }}
                        >
                          <Star className="w-4 h-4" />
                          Write Review
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(appointment.status)}`}>
                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1).toLowerCase()}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </>
  )
}