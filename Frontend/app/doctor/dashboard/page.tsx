'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import DoctorHeader from '@/components/doctor/doctor-header'
import AppointmentsView from '@/components/doctor/appointments-view'
import DoctorReviews from '@/components/patient/doctor-reviews'
import { Calendar, Users, CheckCircle, MessageSquare, Star } from 'lucide-react'
import { doctorAuth } from '@/lib/auth'
import { apiClient } from '@/lib/api'

export default function DoctorDashboardPage() {
  const router = useRouter()
  const [view, setView] = useState<'appointments' | 'reviews'>('appointments')
  const [viewType, setViewType] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming')
  const [showReviewsDialog, setShowReviewsDialog] = useState(false)
  const [stats, setStats] = useState([
    { label: 'Today\'s Appointments', value: '0', icon: Calendar, color: 'text-primary' },
    { label: 'Total Patients', value: '0', icon: Users, color: 'text-accent' },
    { label: 'Completed This Month', value: '0', icon: CheckCircle, color: 'text-emerald-500' },
  ])
  const [doctorRating, setDoctorRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [doctorName, setDoctorName] = useState('Doctor')
  const doctorId = parseInt(doctorAuth.getUserId() || '0')

  const handleLogout = () => {
    doctorAuth.logout()
  }

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        const userId = doctorAuth.getUserId()
        const userName = doctorAuth.getUserName() || 'Doctor'

        if (userId) {
          // Fetch doctor's appointments
          const appointmentsResponse = await apiClient.getAppointmentsByDoctor(parseInt(userId))
          if (appointmentsResponse.data) {
            const appointments = appointmentsResponse.data

            // Calculate stats
            const now = new Date()
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
            const thisMonth = now.getMonth()
            const thisYear = now.getFullYear()

            const todaysAppointments = appointments.filter(apt =>
              apt.date === today && apt.status === 'SCHEDULED'
            ).length

            const completedThisMonth = appointments.filter(apt => {
              const aptDate = new Date(apt.date)
              return apt.status === 'COMPLETED' &&
                     aptDate.getMonth() === thisMonth &&
                     aptDate.getFullYear() === thisYear
            }).length

            // Get unique patients
            const uniquePatients = new Set(appointments.map(apt => apt.patientId)).size

            // Fetch doctor's rating and review count
            try {
              const [ratingResponse, reviewCountResponse] = await Promise.all([
                apiClient.getAverageRating(parseInt(userId)),
                apiClient.getReviewCount(parseInt(userId))
              ])

              const rating = ratingResponse.data || 0
              const reviewCount = reviewCountResponse.data || 0

              setDoctorRating(rating)
              setTotalReviews(reviewCount)
            } catch (error) {
              console.error('Failed to fetch rating and reviews:', error)
            }

            setStats([
              { label: 'Today\'s Appointments', value: todaysAppointments.toString(), icon: Calendar, color: 'text-primary' },
              { label: 'Total Patients', value: uniquePatients.toString(), icon: Users, color: 'text-accent' },
              { label: 'Completed This Month', value: completedThisMonth.toString(), icon: CheckCircle, color: 'text-emerald-500' },
            ])
          }
        }

        setDoctorName(userName)
      } catch (error) {
        console.error('Failed to fetch doctor data:', error)
      }
    }

    fetchDoctorData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <DoctorHeader onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-primary to-accent rounded-lg p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Welcome back, {doctorName}</h1>
            <p className="text-primary-foreground/90">
              Here's an overview of your appointments and patients
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <Card key={idx} className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-muted-foreground">{stat.label}</h3>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                </Card>
              )
            })}

            {/* Reviews Card */}
            <Card className="p-6 space-y-3 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowReviewsDialog(true)}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground">Patient Reviews</h3>
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="text-3xl font-bold text-foreground">{doctorRating.toFixed(1)}</div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= doctorRating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                </div>
              </div>
            </Card>
          </div>

          

          {/* Appointments Section */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">Your Appointments</h2>

              {/* Appointment Status Tabs */}
              <div className="flex gap-2 border-b border-border mb-6">
                {(['upcoming', 'completed', 'cancelled'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setViewType(tab)}
                    className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 -mb-px ${
                      viewType === tab
                        ? 'text-primary border-primary'
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Appointments View */}
              <AppointmentsView viewType={viewType} />
            </div>
          </div>

          {/* Reviews Dialog */}
          <Dialog open={showReviewsDialog} onOpenChange={setShowReviewsDialog}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Patient Reviews ({totalReviews})
                </DialogTitle>
              </DialogHeader>
              <DoctorReviews doctorId={doctorId} />
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  )
}
