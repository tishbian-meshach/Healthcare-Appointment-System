'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { X, CalendarIcon, CreditCard } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { apiClient } from '@/lib/api'

interface Doctor {
  id: string
  name: string
  specialization: string
  consultationFee: number
}

interface DoctorBookingModalProps {
  doctor: Doctor
  onClose: () => void
  onConfirm: () => void
}

const stripePromise = loadStripe('pk_test_51STSpQJINsR3rYnSYsBOu4tUx1rqHsKKQWByULMnm99EfB0czAeelqsOuOLc76PjmZLRzhoL7nFjO6aTqJKy6BWR00wyqA7W8A') // Test publishable key

function PaymentForm({ doctor, selectedDate, selectedTime, notes, onPaymentSuccess, onBack }: {
  doctor: Doctor
  selectedDate: Date
  selectedTime: string
  notes: string
  onPaymentSuccess: () => void
  onBack: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [paymentLoading, setPaymentLoading] = useState(false)

  const handlePayment = async () => {
    if (!stripe || !elements) return

    setPaymentLoading(true)
    try {
      const userId = localStorage.getItem('patient_userId') || localStorage.getItem('userId')
      if (!userId) {
        alert('Please login first')
        return
      }

      // Create payment intent
      const paymentResponse = await apiClient.createPaymentIntent(
        parseInt(userId),
        parseInt(doctor.id),
        doctor.consultationFee
      )

      if (paymentResponse.data && paymentResponse.data.clientSecret) {
        const clientSecret = paymentResponse.data.clientSecret

        // Confirm payment
        const { error } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement)!,
          }
        })

        if (error) {
          alert('Payment failed: ' + error.message)
        } else {
          // Payment successful, confirm payment in backend and book appointment
          try {
            await apiClient.confirmPayment(clientSecret.split('_secret_')[0]) // Extract payment intent ID from client secret
            await onPaymentSuccess()
          } catch (confirmError) {
            console.error('Failed to confirm payment:', confirmError)
            // Still proceed with appointment booking even if confirmation fails
            await onPaymentSuccess()
          }
        }
      }
    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed')
    } finally {
      setPaymentLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Payment Details</h3>
        <p className="text-sm text-muted-foreground">
          Amount: ${doctor.consultationFee}
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Card Information</label>
        <div className="p-3 border rounded-md">
          <CardElement options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }} />
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handlePayment}
          disabled={!stripe || paymentLoading}
          className="flex-1"
        >
          {paymentLoading ? 'Processing...' : `Pay $${doctor.consultationFee}`}
        </Button>
      </div>
    </div>
  )
}

function DoctorBookingModal({ doctor, onClose, onConfirm }: DoctorBookingModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [availableSlotsForDate, setAvailableSlotsForDate] = useState<number | null>(null)
  const [doctorMaxSlots, setDoctorMaxSlots] = useState<number>(0)
  const [bookedAppointments, setBookedAppointments] = useState<any[]>([])
  const [bookedTimesForDate, setBookedTimesForDate] = useState<string[]>([])
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState<'details' | 'payment'>('details')

  // Helper function to convert Date to local date string
  const dateToLocalString = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Generate available time slots
  const timeSlots = [
    { label: '09:00 AM', value: '09:00' },
    { label: '09:30 AM', value: '09:30' },
    { label: '10:00 AM', value: '10:00' },
    { label: '10:30 AM', value: '10:30' },
    { label: '02:00 PM', value: '14:00' },
    { label: '02:30 PM', value: '14:30' },
    { label: '03:00 PM', value: '15:00' },
    { label: '03:30 PM', value: '15:30' },
    { label: '04:00 PM', value: '16:00' },
    { label: '04:30 PM', value: '16:30' }
  ]

  const handleDateChange = async (date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime('') // Reset time when date changes

    if (date) {
      const dateString = dateToLocalString(date)
      try {
        // Get doctor's max slots
        const doctorsResponse = await apiClient.getAllDoctors()
        const doctorData = doctorsResponse.data?.find(d => d.id === parseInt(doctor.id))

        if (doctorData) {
          setDoctorMaxSlots(doctorData.maxSlotsPerDay)

          // Get all appointments for this doctor
          const appointmentsResponse = await apiClient.getAppointmentsByDoctor(parseInt(doctor.id))
          const allAppointments = appointmentsResponse.data || []

          // Filter appointments for selected date
          const dateAppointments = allAppointments.filter(
            apt => apt.date === dateString && apt.status === 'SCHEDULED'
          )

          // Calculate available slots
          const available = Math.max(0, doctorData.maxSlotsPerDay - dateAppointments.length)
          setAvailableSlotsForDate(available)

          // Store booked appointments and times for this date
          setBookedAppointments(dateAppointments)
          setBookedTimesForDate(dateAppointments.map(apt => apt.time.substring(0, 5))) // Extract HH:MM from HH:MM:SS
        }
      } catch (error) {
        console.error('Failed to fetch slot availability:', error)
        setAvailableSlotsForDate(null)
        setBookedTimesForDate([])
      }
    } else {
      setAvailableSlotsForDate(null)
      setBookedTimesForDate([])
    }
  }

  const handleProceedToPayment = () => {
    if (selectedDate && selectedTime) {
      setCurrentStep('payment')
    }
  }

  const handlePaymentSuccess = async () => {
    setBookingLoading(true)
    try {
      const userId = localStorage.getItem('patient_userId') || localStorage.getItem('userId')
      if (!userId) {
        alert('Please login first')
        return
      }

      // Check if slots are available for the selected date
      const dateString = dateToLocalString(selectedDate!)
      const appointmentsResponse = await apiClient.getAppointmentsByDoctor(parseInt(doctor.id))
      const selectedDateAppointments = appointmentsResponse.data?.filter(
        apt => apt.date === dateString && apt.status === 'SCHEDULED'
      ).length || 0

      // Get doctor's max slots (we need to fetch doctor data to get maxSlotsPerDay)
      const doctorsResponse = await apiClient.getAllDoctors()
      const doctorData = doctorsResponse.data?.find(d => d.id === parseInt(doctor.id))

      if (!doctorData) {
        alert('Doctor information not found')
        return
      }

      if (selectedDateAppointments >= doctorData.maxSlotsPerDay) {
        alert('No slots available for this date. Please select a different date.')
        return
      }

      const appointmentData = {
        patientId: parseInt(userId),
        doctorId: parseInt(doctor.id),
        date: dateToLocalString(selectedDate!),
        time: selectedTime + ':00', // Already in HH:mm format, add seconds
        notes: notes || undefined
      }

      const response = await apiClient.bookAppointment(appointmentData)

      if (response.data) {
        // Send notifications and emails
        try {
          // Get patient details
          const patientResponse = await apiClient.getPatientById(parseInt(userId))
          const patient = patientResponse.data

          // Get doctor details
          const doctorResponse = await apiClient.getDoctorById(parseInt(doctor.id))
          const doctorDetails = doctorResponse.data

          if (patient && doctorDetails) {
            const formattedDate = selectedDate!.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })

            // Convert time to 12-hour format
            const [hours, minutes] = selectedTime.split(':').map(Number)
            const period = hours >= 12 ? 'PM' : 'AM'
            const displayHours = hours % 12 || 12
            const formattedTime = `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`

            // Create notification for patient
            await apiClient.createAppointmentNotification({
              patientId: patient.id,
              doctorId: doctorDetails.id,
              userType: 'PATIENT',
              title: 'Appointment Confirmed',
              message: `Your appointment with Dr. ${doctorDetails.name} is confirmed for ${formattedDate} at ${formattedTime}`
            })

            // Create notification for doctor
            await apiClient.createAppointmentNotification({
              patientId: patient.id,
              doctorId: doctorDetails.id,
              userType: 'DOCTOR',
              title: 'New Appointment',
              message: `New appointment with ${patient.name} scheduled for ${formattedDate} at ${formattedTime}`
            })

            // Send email to patient
            await apiClient.sendPatientAppointmentConfirmationEmail({
              patientEmail: patient.email,
              patientName: patient.name,
              doctorName: doctorDetails.name,
              date: formattedDate,
              time: formattedTime
            })

            // Send email to doctor
            await apiClient.sendDoctorAppointmentConfirmationEmail({
              doctorEmail: doctorDetails.email,
              doctorName: doctorDetails.name,
              patientName: patient.name,
              date: formattedDate,
              time: formattedTime
            })
          }
        } catch (notificationError) {
          console.error('Failed to send notifications:', notificationError)
          // Don't fail the booking if notifications fail
        }

        alert('Appointment booked successfully!')
        onConfirm()
      } else {
        alert(response.error || 'Failed to book appointment')
      }
    } catch (error) {
      console.error('Booking failed:', error)
      alert('Failed to book appointment. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              {currentStep === 'details' ? 'Book Appointment' : 'Complete Payment'}
            </h2>
            <p className="text-muted-foreground">{doctor.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-secondary rounded transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {currentStep === 'details' ? (
          <>
            {/* Form */}
            <div className="space-y-4">
              {/* Date Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Select Date</label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? (
                        selectedDate.toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        handleDateChange(date)
                        setCalendarOpen(false)
                      }}
                      disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Time Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Select Time</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={!selectedDate}
                >
                  <option value="">Choose a time...</option>
                  {timeSlots.map(time => {
                    const isBooked = bookedTimesForDate.includes(time.value)
                    return (
                      <option
                        key={time.value}
                        value={time.value}
                        disabled={isBooked}
                        className={isBooked ? 'text-muted-foreground' : ''}
                      >
                        {time.label} {isBooked ? '(Booked)' : ''}
                      </option>
                    )
                  })}
                </select>
                {selectedDate && bookedTimesForDate.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Booked times are disabled and marked as "(Booked)"
                  </p>
                )}
              </div>

              {/* Available Slots Display */}
              {selectedDate && availableSlotsForDate !== null && (
                <div className="bg-secondary/50 rounded p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Available Slots</span>
                    <span className={`font-semibold ${availableSlotsForDate === 0 ? 'text-destructive' : 'text-foreground'}`}>
                      {availableSlotsForDate} / {doctorMaxSlots}
                    </span>
                  </div>
                  {bookedAppointments.length > 0 && (
                    <div className="text-xs">
                      <p className="text-muted-foreground mb-1">Booked appointments:</p>
                      <div className="flex flex-wrap gap-1">
                        {bookedAppointments.map((apt, index) => (
                          <span
                            key={index}
                            className="bg-destructive/10 text-destructive px-2 py-1 rounded text-xs"
                          >
                            {apt.time.substring(0, 5)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {availableSlotsForDate === 0 && (
                    <p className="text-xs text-destructive">No slots available for this date</p>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Additional Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any specific concerns or symptoms..."
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-20 resize-none"
                />
              </div>

              {/* Cost Summary */}
              <div className="bg-secondary/50 rounded p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Consultation Fee</span>
                  <span className="font-semibold text-foreground">${doctor.consultationFee}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleProceedToPayment}
                disabled={!selectedDate || !selectedTime || availableSlotsForDate === 0}
              >
                Proceed to Payment
              </Button>
            </div>
          </>
        ) : (
          <PaymentForm
            doctor={doctor}
            selectedDate={selectedDate!}
            selectedTime={selectedTime}
            notes={notes}
            onPaymentSuccess={handlePaymentSuccess}
            onBack={() => setCurrentStep('details')}
          />
        )}
      </Card>
    </div>
  )
}

export default function DoctorBookingModalWrapper(props: DoctorBookingModalProps) {
  return (
    <Elements stripe={stripePromise}>
      <DoctorBookingModal {...props} />
    </Elements>
  )
}

