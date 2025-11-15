'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CreditCard, Calendar, DollarSign, User } from 'lucide-react'
import { apiClient, Payment, Doctor } from '@/lib/api'

interface PatientTransactionsViewProps {
  patientId: number
}

interface TransactionWithDoctor extends Payment {
  doctorName?: string
}

export default function PatientTransactionsView({ patientId }: PatientTransactionsViewProps) {
  const [transactions, setTransactions] = useState<TransactionWithDoctor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await apiClient.getPaymentsByPatient(patientId)
        if (response.data) {
          // Fetch doctor details for each transaction
          const transactionsWithDoctors = await Promise.all(
            response.data.map(async (transaction: Payment) => {
              try {
                const doctorResponse = await apiClient.getDoctorById(transaction.doctorId)
                const doctor = doctorResponse.data
                return {
                  ...transaction,
                  doctorName: doctor?.name || `Doctor #${transaction.doctorId}`
                }
              } catch (error) {
                console.error(`Failed to fetch doctor ${transaction.doctorId}:`, error)
                return {
                  ...transaction,
                  doctorName: `Doctor #${transaction.doctorId}`
                }
              }
            })
          )

          // Sort by created date, most recent first
          const sortedTransactions = transactionsWithDoctors.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          setTransactions(sortedTransactions)
        }
      } catch (error) {
        console.error('Failed to fetch transactions:', error)
        setTransactions([])
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [patientId])

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'cancelled':
        return 'bg-gray-50 text-gray-700 border-gray-200'
      case 'refunded':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      default:
        return 'bg-secondary text-foreground'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">Loading transactions...</p>
      </Card>
    )
  }

  if (transactions.length === 0) {
    return (
      <Card className="p-12 text-center">
        <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No transactions found</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <CreditCard className="w-5 h-5" />
        <h2 className="text-xl font-semibold">Transaction History</h2>
      </div>

      {transactions.map(transaction => (
        <Card key={transaction.id} className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    Payment #{transaction.id}
                  </h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {transaction.doctorName}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span>{formatDate(transaction.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 flex-shrink-0" />
                  <span className="font-semibold text-foreground">
                    ${transaction.amount} {transaction.currency}
                  </span>
                </div>
                <div>
                  <Badge
                    variant="outline"
                    className={getStatusColor(transaction.status)}
                  >
                    {transaction.status}
                  </Badge>
                </div>
              </div>

              {transaction.stripePaymentIntentId && (
                <div className="text-xs text-muted-foreground">
                  Payment ID: {transaction.stripePaymentIntentId}
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}