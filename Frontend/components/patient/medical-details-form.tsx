'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Heart, User, Phone, FileText, DollarSign } from 'lucide-react'
import { apiClient, MedicalDetails } from '@/lib/api'

interface MedicalDetailsFormProps {
  patientId: number
}

export default function MedicalDetailsForm({ patientId }: MedicalDetailsFormProps) {
  const [medicalDetails, setMedicalDetails] = useState<MedicalDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    fetchMedicalDetails()
  }, [patientId])

  const fetchMedicalDetails = async () => {
    try {
      const response = await apiClient.getMedicalDetailsByPatient(patientId)
      if (response.data) {
        setMedicalDetails(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch medical details:', error)
      // If not found, set to null for creation
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!medicalDetails) return

    setSaving(true)
    try {
      if (medicalDetails.id && medicalDetails.id > 0) {
        // Update existing
        const { id, ...updateData } = medicalDetails
        await apiClient.updateMedicalDetails(medicalDetails.id, updateData)
      } else {
        // Create new - omit id field
        const { id, ...createData } = medicalDetails
        const response = await apiClient.createMedicalDetails(createData)
        if (response.data) {
          setMedicalDetails(response.data)
        }
      }

      setIsEditing(false)
    } catch (error) {
      console.error('Failed to save medical details:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: keyof MedicalDetails, value: string | number) => {
    setMedicalDetails(prev => {
      if (prev) {
        return { ...prev, [field]: value }
      } else {
        // Initialize with empty object if null
        const newDetails: MedicalDetails = {
          id: 0,
          patientId,
          bloodGroup: '',
          allergies: '',
          medicalHistory: '',
          height: 0,
          weight: 0,
          emergencyContact: '',
          emergencyPhone: '',
          chronicConditions: '',
          currentMedications: '',
          insuranceProvider: '',
          insuranceNumber: '',
        }
        return { ...newDetails, [field]: value }
      }
    })
  }

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading medical details...</p>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-semibold">Medical Details</h3>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              {medicalDetails ? 'Edit' : 'Add Details'}
            </Button>
          )}
        </div>

        {isEditing ? (
          /* Edit Form */
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Input
                  id="bloodGroup"
                  value={medicalDetails?.bloodGroup || ''}
                  onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                  placeholder="e.g., A+, B-, O+"
                />
              </div>
              <div>
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={medicalDetails?.height || ''}
                  onChange={(e) => handleInputChange('height', parseFloat(e.target.value) || 0)}
                  placeholder="170"
                />
              </div>
              <div>
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={medicalDetails?.weight || ''}
                  onChange={(e) => handleInputChange('weight', parseFloat(e.target.value) || 0)}
                  placeholder="70"
                />
              </div>
              <div>
                <Label htmlFor="emergencyContact">Emergency Contact</Label>
                <Input
                  id="emergencyContact"
                  value={medicalDetails?.emergencyContact || ''}
                  onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">Emergency Phone</Label>
                <Input
                  id="emergencyPhone"
                  value={medicalDetails?.emergencyPhone || ''}
                  onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                  placeholder="+1-234-567-8900"
                />
              </div>
              <div>
                <Label htmlFor="insuranceProvider">Insurance Provider</Label>
                <Input
                  id="insuranceProvider"
                  value={medicalDetails?.insuranceProvider || ''}
                  onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
                  placeholder="Insurance company name"
                />
              </div>
              <div>
                <Label htmlFor="insuranceNumber">Insurance Number</Label>
                <Input
                  id="insuranceNumber"
                  value={medicalDetails?.insuranceNumber || ''}
                  onChange={(e) => handleInputChange('insuranceNumber', e.target.value)}
                  placeholder="Policy number"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="allergies">Allergies</Label>
              <Textarea
                id="allergies"
                value={medicalDetails?.allergies || ''}
                onChange={(e) => handleInputChange('allergies', e.target.value)}
                placeholder="List any allergies..."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="medicalHistory">Medical History</Label>
              <Textarea
                id="medicalHistory"
                value={medicalDetails?.medicalHistory || ''}
                onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                placeholder="Previous medical conditions, surgeries, etc."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="chronicConditions">Chronic Conditions</Label>
              <Textarea
                id="chronicConditions"
                value={medicalDetails?.chronicConditions || ''}
                onChange={(e) => handleInputChange('chronicConditions', e.target.value)}
                placeholder="Diabetes, hypertension, etc."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="currentMedications">Current Medications</Label>
              <Textarea
                id="currentMedications"
                value={medicalDetails?.currentMedications || ''}
                onChange={(e) => handleInputChange('currentMedications', e.target.value)}
                placeholder="List current medications and dosages..."
                rows={2}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          /* View Mode */
          medicalDetails ? (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Basic Info</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <User className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Blood Group</p>
                        <p className="font-medium">{medicalDetails.bloodGroup || 'Not specified'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">H</span>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Height</p>
                        <p className="font-medium">{medicalDetails.height ? `${medicalDetails.height} cm` : 'Not specified'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">W</span>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Weight</p>
                        <p className="font-medium">{medicalDetails.weight ? `${medicalDetails.weight} kg` : 'Not specified'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Emergency Contact</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <Phone className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Contact Person</p>
                        <p className="font-medium">{medicalDetails.emergencyContact || 'Not specified'}</p>
                      </div>
                    </div>
                    {medicalDetails.emergencyPhone && (
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                        <Phone className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Phone Number</p>
                          <p className="font-medium">{medicalDetails.emergencyPhone}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide pt-2">Insurance</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                      <DollarSign className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Provider</p>
                        <p className="font-medium">{medicalDetails.insuranceProvider || 'Not specified'}</p>
                      </div>
                    </div>
                    {medicalDetails.insuranceNumber && (
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                        <DollarSign className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-xs text-muted-foreground">Policy Number</p>
                          <p className="font-medium">{medicalDetails.insuranceNumber}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Medical Information */}
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Medical Information</h4>
                <div className="grid md:grid-cols-1 gap-4">
                  {medicalDetails.allergies && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                          <p className="text-sm font-medium text-red-800 mb-1">Allergies</p>
                          <p className="text-sm text-red-700">{medicalDetails.allergies}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {medicalDetails.medicalHistory && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                          <p className="text-sm font-medium text-blue-800 mb-1">Medical History</p>
                          <p className="text-sm text-blue-700">{medicalDetails.medicalHistory}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {medicalDetails.chronicConditions && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                          <p className="text-sm font-medium text-orange-800 mb-1">Chronic Conditions</p>
                          <p className="text-sm text-orange-700">{medicalDetails.chronicConditions}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {medicalDetails.currentMedications && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <div>
                          <p className="text-sm font-medium text-green-800 mb-1">Current Medications</p>
                          <p className="text-sm text-green-700">{medicalDetails.currentMedications}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                No medical details found. Please add your medical information.
              </p>
              <Button onClick={() => setIsEditing(true)}>
                Add Medical Details
              </Button>
            </div>
          )
        )}
      </div>
    </Card>
  )
}