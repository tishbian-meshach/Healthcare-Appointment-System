'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { X, Plus, Pill } from 'lucide-react'
import { apiClient, EPrescription } from '@/lib/api'

interface EPrescriptionFormProps {
  appointmentId: number
  doctorId: number
  patientId: number
  onClose: () => void
  onSuccess: () => void
  existingPrescription?: EPrescription
  isEditing?: boolean
}

interface Medication {
  medicationName: string
  dosage?: string
  frequency?: string
  duration?: string
  instructions?: string
}

export default function EPrescriptionForm({
  appointmentId,
  doctorId,
  patientId,
  onClose,
  onSuccess,
  existingPrescription,
  isEditing = false
}: EPrescriptionFormProps) {
  const [diagnosis, setDiagnosis] = useState('')
  const [instructions, setInstructions] = useState('')
  const [notes, setNotes] = useState('')
  const [medications, setMedications] = useState<Medication[]>([
    { medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ])
  const [loading, setLoading] = useState(false)

  // Pre-populate form when editing
  useEffect(() => {
    if (isEditing && existingPrescription) {
      setDiagnosis(existingPrescription.diagnosis || '')
      setInstructions(existingPrescription.instructions || '')
      setNotes(existingPrescription.notes || '')
      setMedications(existingPrescription.medications.length > 0
        ? existingPrescription.medications
        : [{ medicationName: '', dosage: '', frequency: '', duration: '', instructions: '' }]
      )
    }
  }, [isEditing, existingPrescription])

  const addMedication = () => {
    setMedications([...medications, {
      medicationName: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    }])
  }

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index))
    }
  }

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updatedMedications = medications.map((med, i) =>
      i === index ? { ...med, [field]: value } : med
    )
    setMedications(updatedMedications)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    if (!diagnosis.trim()) {
      alert('Please enter a diagnosis')
      return
    }

    const validMedications = medications.filter(med => med.medicationName.trim())
    if (validMedications.length === 0) {
      alert('Please add at least one medication')
      return
    }

    setLoading(true)
    try {
      const prescriptionData = {
        appointmentId,
        doctorId,
        patientId,
        diagnosis: diagnosis.trim(),
        medications: validMedications,
        instructions: instructions.trim() || undefined,
        notes: notes.trim() || undefined
      }

    let response;
    if (isEditing && existingPrescription) {
      response = await apiClient.updateEPrescription(existingPrescription.id, prescriptionData)
      if (response.data) {
        // Send notification to patient about prescription update
        try {
          console.log('Sending prescription update notification...')
          const patientResponse = await apiClient.getPatientById(patientId)
          const patient = patientResponse.data

          if (patient) {
            console.log('Patient found:', patient.email)
            const emailResponse = await apiClient.sendGeneralEmail({
              recipientEmail: patient.email,
              subject: 'E-Prescription Updated',
              message: `Your e-prescription for appointment on ${new Date().toLocaleDateString()} has been updated by your doctor. Please check your appointment details for the latest prescription information.`
            })
            console.log('Email sent successfully:', emailResponse)
          } else {
            console.log('Patient not found')
          }
        } catch (notificationError) {
          console.error('Failed to send prescription update notification:', notificationError)
        }

        alert('E-prescription updated successfully!')
      }
    } else {
      response = await apiClient.createEPrescription(prescriptionData)
      if (response.data) {
        // Send notification to patient about new prescription
        try {
          console.log('Sending prescription creation notification...')
          const patientResponse = await apiClient.getPatientById(patientId)
          const patient = patientResponse.data

          if (patient) {
            console.log('Patient found:', patient.email)
            const emailResponse = await apiClient.sendGeneralEmail({
              recipientEmail: patient.email,
              subject: 'New E-Prescription Available',
              message: `Your doctor has created a new e-prescription for your appointment. Please check your appointment details to view the prescription.`
            })
            console.log('Email sent successfully:', emailResponse)
          } else {
            console.log('Patient not found')
          }
        } catch (notificationError) {
          console.error('Failed to send prescription creation notification:', notificationError)
        }

        alert('E-prescription created successfully!')
      }
    }

    if (response.data) {
      onSuccess()
      onClose()
    } else {
      alert(response.error || `Failed to ${isEditing ? 'update' : 'create'} e-prescription`)
    }
    } catch (error) {
      console.error('Failed to create e-prescription:', error)
      alert('Failed to create e-prescription. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            {isEditing ? 'Edit E-Prescription' : 'Create E-Prescription'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Diagnosis */}
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Diagnosis *</Label>
            <Textarea
              id="diagnosis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Enter patient diagnosis..."
              rows={3}
              required
            />
          </div>

          {/* Medications */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-semibold">Medications *</Label>
              <Button type="button" onClick={addMedication} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Medication
              </Button>
            </div>

            {medications.map((medication, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-primary" />
                    <span className="font-medium">Medication {index + 1}</span>
                  </div>
                  {medications.length > 1 && (
                    <Button
                      type="button"
                      onClick={() => removeMedication(index)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`med-name-${index}`}>Medication Name *</Label>
                    <Input
                      id={`med-name-${index}`}
                      value={medication.medicationName}
                      onChange={(e) => updateMedication(index, 'medicationName', e.target.value)}
                      placeholder="e.g., Amoxicillin"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`dosage-${index}`}>Dosage</Label>
                    <Input
                      id={`dosage-${index}`}
                      value={medication.dosage}
                      onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                      placeholder="e.g., 500mg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`frequency-${index}`}>Frequency</Label>
                    <Input
                      id={`frequency-${index}`}
                      value={medication.frequency}
                      onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                      placeholder="e.g., 3 times daily"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`duration-${index}`}>Duration</Label>
                    <Input
                      id={`duration-${index}`}
                      value={medication.duration}
                      onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                      placeholder="e.g., 7 days"
                    />
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Label htmlFor={`med-instructions-${index}`}>Special Instructions</Label>
                  <Textarea
                    id={`med-instructions-${index}`}
                    value={medication.instructions}
                    onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                    placeholder="e.g., Take with food, avoid alcohol..."
                    rows={2}
                  />
                </div>
              </Card>
            ))}
          </div>

          {/* General Instructions */}
          <div className="space-y-2">
            <Label htmlFor="instructions">General Instructions</Label>
            <Textarea
              id="instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="General instructions for the patient..."
              rows={3}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes for the patient..."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update E-Prescription' : 'Create E-Prescription')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}