import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Heart, LogOut, User, X } from 'lucide-react'
import { apiClient, Patient } from '@/lib/api'
import { patientAuth } from '@/lib/auth'

interface PatientHeaderProps {
  onLogout: () => void
}

export default function PatientHeader({ onLogout }: PatientHeaderProps) {
  const [showProfile, setShowProfile] = useState(false)
  const [patient, setPatient] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editData, setEditData] = useState({
    name: '',
    email: '',
    age: 0,
    gender: '',
    contactNo: '',
  })

  const handleProfileClick = async () => {
    if (!patient) {
      setLoading(true)
      try {
        const userId = patientAuth.getUserId()
        if (userId) {
          const response = await apiClient.getPatientById(parseInt(userId))
          if (response.data) {
            setPatient(response.data)
            setEditData({
              name: response.data.name,
              email: response.data.email,
              age: response.data.age,
              gender: response.data.gender,
              contactNo: response.data.contactNo,
            })
          }
        }
      } catch (error) {
        console.error('Failed to fetch patient profile:', error)
      } finally {
        setLoading(false)
      }
    }
    setShowProfile(true)
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const userId = patientAuth.getUserId()
      if (userId) {
        const response = await apiClient.updatePatient(parseInt(userId), editData)
        if (response.data) {
          setPatient(response.data)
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
          <Link href="/patient/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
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
              <h2 className="text-2xl font-bold text-foreground">Patient Profile</h2>
              <button
                onClick={() => setShowProfile(false)}
                className="p-1 hover:bg-secondary rounded transition-colors"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>

            {loading ? (
              <p className="text-muted-foreground">Loading profile...</p>
            ) : patient ? (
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
                      <label className="text-sm font-medium text-foreground">Email</label>
                      <Input
                        type="email"
                        value={editData.email}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Age</label>
                      <Input
                        type="number"
                        value={editData.age}
                        onChange={(e) => setEditData({ ...editData, age: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Gender</label>
                      <select
                        value={editData.gender}
                        onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                        className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Contact Number</label>
                      <Input
                        value={editData.contactNo}
                        onChange={(e) => setEditData({ ...editData, contactNo: e.target.value })}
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
                        <p className="font-semibold text-foreground">{patient.name}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Email</p>
                        <p className="font-semibold text-foreground">{patient.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Age</p>
                        <p className="font-semibold text-foreground">{patient.age}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Gender</p>
                        <p className="font-semibold text-foreground">{patient.gender}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Contact Number</p>
                        <p className="font-semibold text-foreground">{patient.contactNo}</p>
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
