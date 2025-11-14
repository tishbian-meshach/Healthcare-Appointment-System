'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { X } from 'lucide-react'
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

export default function DoctorBookingModal({ doctor, onClose, onConfirm }: DoctorBookingModalProps) {
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [availableSlotsForDate, setAvailableSlotsForDate] = useState<number | null>(null)
  const [doctorMaxSlots, setDoctorMaxSlots] = useState<number>(0)
  const [bookedAppointments, setBookedAppointments] = useState<any[]>([])
  const [bookedTimesForDate, setBookedTimesForDate] = useState<string[]>([])

  // Generate available dates (next 7 days)
  const generateDates = () => {
    const dates = []
    for (let i = 1; i <= 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      dates.push(date.toISOString().split('T')[0])
    }
    return dates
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

  const availableDates = generateDates()

  const handleDateChange = async (date: string) => {
    setSelectedDate(date)
    setSelectedTime('') // Reset time when date changes

    if (date) {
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
            apt => apt.date === date && apt.status === 'SCHEDULED'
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

  const handleConfirm = async () => {
    if (selectedDate && selectedTime) {
      try {
        const userId = localStorage.getItem('userId')
        if (!userId) {
          alert('Please login first')
          return
        }

        // Check if slots are available for the selected date
        const appointmentsResponse = await apiClient.getAppointmentsByDoctor(parseInt(doctor.id))
        const selectedDateAppointments = appointmentsResponse.data?.filter(
          apt => apt.date === selectedDate && apt.status === 'SCHEDULED'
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
          date: selectedDate,
          time: selectedTime + ':00', // Already in HH:mm format, add seconds
          notes: notes || undefined
        }

        const response = await apiClient.bookAppointment(appointmentData)

        if (response.data) {
          alert('Appointment booked successfully!')
          onConfirm()
        } else {
          alert(response.error || 'Failed to book appointment')
        }
      } catch (error) {
        console.error('Booking failed:', error)
        alert('Failed to book appointment. Please try again.')
      }
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Book Appointment</h2>
            <p className="text-muted-foreground">{doctor.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-secondary rounded transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Date Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Select Date</label>
            <select
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Choose a date...</option>
              {availableDates.map(date => (
                <option key={date} value={date}>
                  {new Date(date).toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </option>
              ))}
            </select>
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
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedTime || availableSlotsForDate === 0}
          >
            Confirm Booking
          </Button>
        </div>
      </Card>
    </div>
  )
}
