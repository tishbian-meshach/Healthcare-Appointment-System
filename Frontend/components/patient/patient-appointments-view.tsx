'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Clock, User, MapPin, Phone, CheckCircle, XCircle } from 'lucide-react'
import { apiClient, Appointment } from '@/lib/api'

interface PatientAppointmentsViewProps {}

export default function PatientAppointmentsView({}: PatientAppointmentsViewProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const userId = localStorage.getItem('userId')
        if (!userId) return

        const response = await apiClient.getAppointmentsByPatient(parseInt(userId))
        if (response.data) {
          setAppointments(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch appointments:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [])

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

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground mb-4">My Appointments</h2>
      {appointments.map(appointment => (
        <Card
          key={appointment.id}
          className="p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            {/* Left Content */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Appointment #{appointment.id}</h3>
                  <p className="text-sm text-muted-foreground">Doctor ID: {appointment.doctorId}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</span>
                </div>
              </div>

              {appointment.notes && (
                <div className="bg-secondary/50 rounded p-3">
                  <p className="text-sm text-muted-foreground">Notes: {appointment.notes}</p>
                </div>
              )}
            </div>

            {/* Status Badge */}
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(appointment.status)}`}>
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1).toLowerCase()}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}