'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Star, MapPin, Clock, BookOpen, X, User } from 'lucide-react'
import DoctorBookingModal from './doctor-booking-modal'
import DoctorReviews from './doctor-reviews'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { apiClient, Doctor as ApiDoctor, Review } from '@/lib/api'

interface Doctor {
  id: string
  name: string
  specialization: string
  rating: number
  reviews: number
  location: string
  experience: number
  availableSlots: number
  consultationFee: number
  hospitalName: string
  image?: string
}

// Mock doctors data - will be replaced with API call
const MOCK_DOCTORS: Doctor[] = [
  {
    id: '1',
    name: 'Dr. Sarah Johnson',
    specialization: 'Cardiology',
    rating: 4.8,
    reviews: 245,
    location: 'Medical Center, New York',
    experience: 12,
    availableSlots: 5,
    consultationFee: 150,
    hospitalName: 'CMC',
  },
  {
    id: '2',
    name: 'Dr. Michael Chen',
    specialization: 'Neurology',
    rating: 4.9,
    reviews: 189,
    location: 'Health Plaza, Boston',
    experience: 15,
    availableSlots: 3,
    consultationFee: 180,
    hospitalName: 'CMC',
  },
  {
    id: '3',
    name: 'Dr. Emily Rodriguez',
    specialization: 'Orthopedics',
    rating: 4.7,
    reviews: 312,
    location: 'City Hospital, LA',
    experience: 10,
    availableSlots: 8,
    consultationFee: 160,
    hospitalName: 'CMC',
  },
  {
    id: '4',
    name: 'Dr. James Wilson',
    specialization: 'General Medicine',
    rating: 4.6,
    reviews: 428,
    location: 'Downtown Clinic, Chicago',
    experience: 18,
    availableSlots: 12,
    consultationFee: 120,
    hospitalName: 'CMC',
  },
  {
    id: '5',
    name: 'Dr. Lisa Anderson',
    specialization: 'Dermatology',
    rating: 4.9,
    reviews: 267,
    location: 'Beauty & Health, Miami',
    experience: 9,
    availableSlots: 6,
    consultationFee: 140,
    hospitalName: 'CMC',
  },
  {
    id: '6',
    name: 'Dr. Robert Taylor',
    specialization: 'Dentistry',
    rating: 4.8,
    reviews: 156,
    location: 'Smile Clinic, Seattle',
    experience: 14,
    availableSlots: 4,
    consultationFee: 130,
    hospitalName: 'CMC',
  },
]

interface DoctorsListProps {
  onSelectDoctor: (doctorId: string) => void
  selectedDoctor: string | null
  patientId?: number
}

export default function DoctorsList({ onSelectDoctor, selectedDoctor, patientId }: DoctorsListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('')
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null)
  const [reviewsDoctor, setReviewsDoctor] = useState<Doctor | null>(null)
  const [showReviewsModal, setShowReviewsModal] = useState(false)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await apiClient.getAllDoctors()
        if (response.data) {
          // Transform API doctors to component format with dynamic slot calculation
          const transformedDoctors: Doctor[] = await Promise.all(
            response.data.map(async (apiDoc: ApiDoctor) => {
              // Calculate available slots for today using local date
              const today = new Date()
              const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
              const appointmentsResponse = await apiClient.getAppointmentsByDoctor(apiDoc.id)
              const todaysAppointments = appointmentsResponse.data?.filter(
                apt => apt.date === todayString && apt.status === 'SCHEDULED'
              ).length || 0

              const availableSlots = Math.max(0, apiDoc.maxSlotsPerDay - todaysAppointments)

              // Fetch real rating and review count
              const ratingResponse = await apiClient.getAverageRating(apiDoc.id)
              const reviewCountResponse = await apiClient.getReviewCount(apiDoc.id)

              const rating = ratingResponse.data || 0
              const reviews = reviewCountResponse.data || 0

              return {
                id: apiDoc.id.toString(),
                name: apiDoc.name,
                specialization: apiDoc.specialization,
                rating: rating,
                reviews: reviews,
                location: apiDoc.hospitalName || 'Medical Center',
                experience: apiDoc.experience,
                availableSlots: availableSlots,
                consultationFee: apiDoc.consultationFee,
                hospitalName: apiDoc.hospitalName,
              }
            })
          )
          setDoctors(transformedDoctors)
        }
      } catch (error) {
        console.error('Failed to fetch doctors:', error)
        // Fallback to mock data if API fails
        setDoctors(MOCK_DOCTORS)
      } finally {
        setLoading(false)
      }
    }

    fetchDoctors()
  }, [])

  const specializations = Array.from(new Set(doctors.map(d => d.specialization)))

  const handleViewReviews = (doctor: Doctor) => {
    setReviewsDoctor(doctor)
    setShowReviewsModal(true)
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = (doctor.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                          (doctor.specialization?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    const matchesSpecialization = !selectedSpecialization || doctor.specialization === selectedSpecialization
    return matchesSearch && matchesSpecialization
  })

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Input
            type="search"
            placeholder="Search doctors by name or specialization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-card"
          />
          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="px-4 py-2 rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Specializations</option>
            {specializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Loading doctors...</p>
        </Card>
      ) : (
        <>
          {/* Doctors Grid */}
          {filteredDoctors.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map(doctor => (
            <Card
              key={doctor.id}
              className={`p-6 space-y-4 hover:shadow-lg transition-shadow cursor-pointer ${
                selectedDoctor === doctor.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => onSelectDoctor(doctor.id)}
            >
              {/* Header */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">{doctor.name}</h3>
                <p className="text-sm text-primary font-medium">{doctor.specialization}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold text-foreground">{doctor.rating}</span>
                </div>
                <span className="text-sm text-muted-foreground">({doctor.reviews} reviews)</span>
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-sm text-muted-foreground hover:text-primary"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewReviews(doctor)
                  }}
                >
                  View All
                </Button>
              </div>

              {/* Info */}
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{doctor.hospitalName}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>{doctor.experience}+ years experience</span>
                </div>
              </div>

              {/* Available and Fee */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Available Slots</p>
                  <p className="font-semibold text-foreground">{doctor.availableSlots}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Consultation</p>
                  <p className="font-semibold text-foreground">${doctor.consultationFee}</p>
                </div>
              </div>

              {/* Book Button */}
              <Button
                className="w-full gap-2"
                disabled={doctor.availableSlots === 0}
                onClick={(e) => {
                  e.stopPropagation()
                  setBookingDoctor(doctor)
                }}
              >
                <BookOpen className="w-4 h-4" />
                {doctor.availableSlots === 0 ? 'No Slots Available' : 'Book Appointment'}
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No doctors found matching your criteria.</p>
        </Card>
      )}

      {/* Reviews Modal */}
      <Dialog open={showReviewsModal} onOpenChange={setShowReviewsModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Reviews for {reviewsDoctor?.name}</DialogTitle>
          </DialogHeader>
          {reviewsDoctor && (
            <DoctorReviews doctorId={parseInt(reviewsDoctor.id)} patientId={patientId} />
          )}
        </DialogContent>
      </Dialog>

      {/* Booking Modal */}
      {bookingDoctor && (
        <DoctorBookingModal
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          onConfirm={() => {
            setBookingDoctor(null)
            // Handle booking confirmation
          }}
        />
      )}
    </>
    )}
  </div>
)
}
