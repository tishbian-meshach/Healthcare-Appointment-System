import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Heart, LogOut, Bell, User, X } from 'lucide-react'
import { apiClient, Doctor } from '@/lib/api'
import { doctorAuth } from '@/lib/auth'

interface DoctorHeaderProps {
  onLogout: () => void
}

export default function DoctorHeader({ onLogout }: DoctorHeaderProps) {
  const [showProfile, setShowProfile] = useState(false)
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editData, setEditData] = useState({
    name: '',
    specialization: '',
    email: '',
    hospitalName: '',
    experience: 0,
    maxSlotsPerDay: 0,
    consultationFee: 0,
  })

  const handleProfileClick = async () => {
    if (!doctor) {
      setLoading(true)
      try {
        const userId = doctorAuth.getUserId()
        if (userId) {
          // Note: We don't have a direct getDoctorById API, so we'll get all doctors and find the one with matching ID
          const response = await apiClient.getAllDoctors()
          if (response.data) {
            const foundDoctor = response.data.find((d: Doctor) => d.id === parseInt(userId))
            if (foundDoctor) {
              setDoctor(foundDoctor)
              setEditData({
                name: foundDoctor.name,
                specialization: foundDoctor.specialization,
                email: foundDoctor.email,
                hospitalName: foundDoctor.hospitalName,
                experience: foundDoctor.experience,
                maxSlotsPerDay: foundDoctor.maxSlotsPerDay,
                consultationFee: foundDoctor.consultationFee,
              })
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch doctor profile:', error)
      } finally {
        setLoading(false)
      }
    }
    setShowProfile(true)
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const userId = doctorAuth.getUserId()
      if (userId) {
        const response = await apiClient.updateDoctor(parseInt(userId), editData)
        if (response.data) {
          setDoctor(response.data)
          alert('Profile updated successfully!')
          setEditing(false)
        } else {
          alert(response.error || 'Failed to update profile')
        }
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
      alert('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/doctor/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Heart className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold text-foreground">HealthCare</span>
          </Link>

          <div className="flex items-center gap-4">
            
            <button
              onClick={handleProfileClick}
              className="p-2 hover:bg-secondary rounded-lg transition-colors text-foreground"
            >
              <User className="w-5 h-5" />
            </button>
            <Button variant="outline" size="sm" onClick={onLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-6 space-y-6">
            <div className="flex items-start justify-between">
              <h2 className="text-2xl font-bold text-foreground">Doctor Profile</h2>
              <button
                onClick={() => setShowProfile(false)}
                className="p-1 hover:bg-secondary rounded transition-colors"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>

            {loading ? (
              <p className="text-muted-foreground">Loading profile...</p>
            ) : doctor ? (
              <div className="space-y-4">
                {editing ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Name</label>
                      <Input
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Specialization</label>
                      <Input
                        value={editData.specialization}
                        onChange={(e) => setEditData({ ...editData, specialization: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Email</label>
                      <Input
                        type="email"
                        value={editData.email}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Hospital Name</label>
                      <Input
                        value={editData.hospitalName}
                        onChange={(e) => setEditData({ ...editData, hospitalName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Experience (years)</label>
                      <Input
                        type="number"
                        value={editData.experience}
                        onChange={(e) => setEditData({ ...editData, experience: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Max Slots Per Day</label>
                      <Input
                        type="number"
                        value={editData.maxSlotsPerDay}
                        onChange={(e) => setEditData({ ...editData, maxSlotsPerDay: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Consultation Fee ($)</label>
                      <Input
                        type="number"
                        value={editData.consultationFee}
                        onChange={(e) => setEditData({ ...editData, consultationFee: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button onClick={handleSaveProfile} disabled={saving} className="flex-1">
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button variant="outline" onClick={() => setEditing(false)} disabled={saving} className="flex-1">
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Name</p>
                        <p className="font-semibold text-foreground">{doctor.name}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Specialization</p>
                        <p className="font-semibold text-foreground">{doctor.specialization}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Email</p>
                        <p className="font-semibold text-foreground">{doctor.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Hospital</p>
                        <p className="font-semibold text-foreground">{doctor.hospitalName}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Experience</p>
                        <p className="font-semibold text-foreground">{doctor.experience} years</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Max Slots Per Day</p>
                        <p className="font-semibold text-foreground">{doctor.maxSlotsPerDay}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Consultation Fee</p>
                        <p className="font-semibold text-foreground">${doctor.consultationFee}</p>
                      </div>
                    </div>
                    <Button onClick={() => setEditing(true)} className="w-full">
                      Edit Profile
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">Failed to load profile</p>
            )}
          </Card>
        </div>
      )}
    </>
  )
}
