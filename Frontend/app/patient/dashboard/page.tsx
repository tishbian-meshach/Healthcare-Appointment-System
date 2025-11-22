'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LogOut, Clock, MapPin, Star, Calendar, Bell, Heart, CreditCard } from 'lucide-react'
import DoctorsList from '@/components/patient/doctors-list'
import PatientHeader from '@/components/patient/patient-header'
import PatientAppointmentsView from '@/components/patient/patient-appointments-view'
import PatientTransactionsView from '@/components/patient/patient-transactions-view'
import NotificationsList from '@/components/notifications/notifications-list'
import MedicalDetailsForm from '@/components/patient/medical-details-form'
import { auth } from '@/lib/auth'
import { apiClient } from '@/lib/api'

export default function PatientDashboardPage() {
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null)
  const [view, setView] = useState<'doctors' | 'appointments' | 'transactions' | 'notifications' | 'medical'>('doctors')
  const [appointmentViewType, setAppointmentViewType] = useState<'scheduled' | 'completed' | 'cancelled'>('scheduled')
  const [patientData, setPatientData] = useState<{ age: number; gender: string; medicalHistory?: string } | null>(null)
  const router = useRouter()
  const patientId = parseInt(auth.getUserId() || '0')

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const response = await apiClient.getPatientById(patientId)
        if (response.data) {
          setPatientData({
            age: response.data.age,
            gender: response.data.gender,
            medicalHistory: undefined // Could be fetched from medical details if needed
          })
        }
      } catch (error) {
        console.error('Failed to fetch patient data:', error)
      }
    }

    if (patientId) {
      fetchPatientData()
    }
  }, [patientId])

  const handleLogout = () => {
    auth.logout()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PatientHeader onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Hero Section */}
          <div className="bg-gradient-to-r from-primary to-accent rounded-lg p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Welcome to HealthCare</h1>
            <p className="text-primary-foreground/90">
              Schedule a consultation with our experienced healthcare professionals
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 border-b border-border mb-6 overflow-x-auto">
            <button
              onClick={() => setView('doctors')}
              className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 -mb-px whitespace-nowrap ${
                view === 'doctors'
                  ? 'text-primary border-primary'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              }`}
            >
              Book Appointment
            </button>
            <button
              onClick={() => setView('appointments')}
              className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 -mb-px whitespace-nowrap ${
                view === 'appointments'
                  ? 'text-primary border-primary'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              }`}
            >
              My Appointments
            </button>
            <button
              onClick={() => setView('transactions')}
              className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 -mb-px whitespace-nowrap ${
                view === 'transactions'
                  ? 'text-primary border-primary'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              }`}
            >
              <CreditCard className="w-4 h-4 inline mr-1" />
              Transactions
            </button>
            <button
              onClick={() => setView('medical')}
              className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 -mb-px whitespace-nowrap ${
                view === 'medical'
                  ? 'text-primary border-primary'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              }`}
            >
              <Heart className="w-4 h-4 inline mr-1" />
              Medical Details
            </button>
          </div>

          {/* Content based on view */}
          {view === 'doctors' ? (
            <DoctorsList onSelectDoctor={setSelectedDoctor} selectedDoctor={selectedDoctor} patientId={patientId} />
          ) : view === 'appointments' ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">My Appointments</h2>

                {/* Appointment Status Tabs */}
                <div className="flex gap-2 mb-6">
                  {(['scheduled', 'completed', 'cancelled'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setAppointmentViewType(tab)}
                      className={`px-4 py-2 font-medium text-sm rounded-md transition-colors ${
                        appointmentViewType === tab
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Appointments View */}
                <PatientAppointmentsView viewType={appointmentViewType} />
              </div>
            </div>
          ) : view === 'transactions' ? (
            <PatientTransactionsView patientId={patientId} />
          ) : view === 'medical' ? (
            <MedicalDetailsForm patientId={patientId} />
          ) : null}

          {/* Quick Tips */}
          <Card className="bg-secondary border border-border p-6 space-y-4">
            <h3 className="font-semibold text-lg text-foreground">How to Book an Appointment</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex gap-3">
                <div className="text-2xl">1</div>
                <div>
                  <p className="font-medium text-foreground">Select a Doctor</p>
                  <p className="text-sm text-muted-foreground">Browse our list of specialized doctors</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-2xl">2</div>
                <div>
                  <p className="font-medium text-foreground">Choose Time Slot</p>
                  <p className="text-sm text-muted-foreground">Pick an available appointment time</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="text-2xl">3</div>
                <div>
                  <p className="font-medium text-foreground">Confirm Booking</p>
                  <p className="text-sm text-muted-foreground">Get instant confirmation</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
