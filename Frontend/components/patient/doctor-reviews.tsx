'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Star, MessageSquare, User } from 'lucide-react'
import { apiClient, Review } from '@/lib/api'

interface DoctorReviewsProps {
  doctorId: number
  patientId?: number
}

export default function DoctorReviews({ doctorId, patientId }: DoctorReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [patientNames, setPatientNames] = useState<Record<number, string>>({})

  useEffect(() => {
    fetchReviews()
  }, [doctorId])

  useEffect(() => {
    const fetchPatientNames = async () => {
      const uniquePatientIds = [...new Set(reviews.map(review => review.patientId))]
      const names: Record<number, string> = {}

      for (const patientId of uniquePatientIds) {
        if (!patientNames[patientId]) {
          try {
            const response = await apiClient.getPatientById(patientId)
            if (response.data) {
              names[patientId] = response.data.name
            }
          } catch (error) {
            console.error(`Failed to fetch patient ${patientId}:`, error)
            names[patientId] = `Patient #${patientId}`
          }
        }
      }

      if (Object.keys(names).length > 0) {
        setPatientNames(prev => ({ ...prev, ...names }))
      }
    }

    if (reviews.length > 0) {
      fetchPatientNames()
    }
  }, [reviews, patientNames])

  const fetchReviews = async () => {
    try {
      const response = await apiClient.getReviewsByDoctor(doctorId)
      if (response.data) {
        setReviews(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async () => {
    if (!patientId) return

    setSubmitting(true)
    try {
      const response = await apiClient.createReview({
        patientId,
        doctorId,
        rating,
        comment: comment.trim() || undefined,
      })

      if (response.data) {
        setReviews(prev => [response.data!, ...prev])
        setShowReviewForm(false)
        setRating(5)
        setComment('')
      }
    } catch (error) {
      console.error('Failed to submit review:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-6 h-6 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive ? () => onRatingChange?.(star) : undefined}
          />
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Loading reviews...</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Reviews ({reviews.length})</h3>
        </div>
        {patientId && !showReviewForm && (
          <Button onClick={() => setShowReviewForm(true)}>
            Write Review
          </Button>
        )}
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <Card className="p-6">
          <h4 className="font-semibold mb-4">Write a Review</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              {renderStars(rating, true, setRating)}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Comment (optional)</label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSubmitReview}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowReviewForm(false)
                  setRating(5)
                  setComment('')
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id} className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {patientNames[review.patientId] || `Patient #${review.patientId}`}
                    </span>
                  </div>
                  {renderStars(review.rating)}
                </div>
                {review.comment && (
                  <p className="text-sm text-foreground">{review.comment}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
        </Card>
      )}
    </div>
  )
}