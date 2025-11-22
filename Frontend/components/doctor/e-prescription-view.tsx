'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Pill, FileText, Calendar, User, Edit } from 'lucide-react'
import { apiClient, EPrescription } from '@/lib/api'

interface EPrescriptionViewProps {
  appointmentId: number
  onClose: () => void
  onEdit?: (prescription: EPrescription) => void
  canEdit?: boolean
}

export default function EPrescriptionView({
  appointmentId,
  onClose,
  onEdit,
  canEdit = false
}: EPrescriptionViewProps) {
  const [prescriptions, setPrescriptions] = useState<EPrescription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const response = await apiClient.getEPrescriptionsByAppointment(appointmentId)
        if (response.data) {
          setPrescriptions(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch prescriptions:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPrescriptions()
  }, [appointmentId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'EXPIRED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-2xl p-6">
          <p className="text-center text-muted-foreground">Loading prescriptions...</p>
        </Card>
      </div>
    )
  }

  if (prescriptions.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-2xl p-6">
          <div className="text-center space-y-4">
            <FileText className="w-16 h-16 mx-auto text-muted-foreground" />
            <div>
              <h3 className="text-lg font-semibold text-foreground">No E-Prescriptions Found</h3>
              <p className="text-muted-foreground">No electronic prescriptions have been created for this appointment yet.</p>
            </div>
            <Button onClick={onClose}>Close</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">E-Prescription Details</h2>
          <div className="flex gap-2">
            {canEdit && onEdit && prescriptions.length > 0 && (
              <Button onClick={() => onEdit(prescriptions[0])} variant="outline">
                <Edit className="w-4 h-4 mr-2" />
                Edit Prescription
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </div>

        <div className="space-y-6">
          {prescriptions.map((prescription) => (
            <Card key={prescription.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Pill className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">E-Prescription #{prescription.id}</h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(prescription.prescriptionDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <Badge className={getStatusColor(prescription.status)}>
                  {prescription.status}
                </Badge>
              </div>

              {/* Diagnosis */}
              {prescription.diagnosis && (
                <div className="mb-4">
                  <h4 className="font-medium text-foreground mb-2">Diagnosis</h4>
                  <p className="text-muted-foreground bg-muted p-3 rounded-md">{prescription.diagnosis}</p>
                </div>
              )}

              {/* Medications */}
              <div className="mb-4">
                <h4 className="font-medium text-foreground mb-3">Medications</h4>
                <div className="space-y-3">
                  {prescription.medications.map((medication, index) => (
                    <Card key={index} className="p-4 bg-muted/50">
                      <div className="flex items-start gap-3">
                        <Pill className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h5 className="font-medium text-foreground">{medication.medicationName}</h5>
                          <div className="grid md:grid-cols-3 gap-2 mt-2 text-sm">
                            {medication.dosage && (
                              <div>
                                <span className="text-muted-foreground">Dosage:</span>
                                <span className="ml-1 font-medium">{medication.dosage}</span>
                              </div>
                            )}
                            {medication.frequency && (
                              <div>
                                <span className="text-muted-foreground">Frequency:</span>
                                <span className="ml-1 font-medium">{medication.frequency}</span>
                              </div>
                            )}
                            {medication.duration && (
                              <div>
                                <span className="text-muted-foreground">Duration:</span>
                                <span className="ml-1 font-medium">{medication.duration}</span>
                              </div>
                            )}
                          </div>
                          {medication.instructions && (
                            <div className="mt-2">
                              <span className="text-muted-foreground text-sm">Instructions:</span>
                              <p className="text-sm mt-1">{medication.instructions}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              {prescription.instructions && (
                <div className="mb-4">
                  <h4 className="font-medium text-foreground mb-2">General Instructions</h4>
                  <p className="text-muted-foreground bg-muted p-3 rounded-md">{prescription.instructions}</p>
                </div>
              )}

              {/* Notes */}
              {prescription.notes && (
                <div className="mb-4">
                  <h4 className="font-medium text-foreground mb-2">Additional Notes</h4>
                  <p className="text-muted-foreground bg-muted p-3 rounded-md">{prescription.notes}</p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Created: {new Date(prescription.createdAt).toLocaleDateString()}</span>
                  </div>
                  {prescription.updatedAt && prescription.updatedAt !== prescription.createdAt && (
                    <div className="flex items-center gap-1">
                      <span>Updated: {new Date(prescription.updatedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>
    </div>
  )
}