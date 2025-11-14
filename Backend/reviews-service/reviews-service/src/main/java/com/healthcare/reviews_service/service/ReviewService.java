package com.healthcare.reviews_service.service;

import com.healthcare.reviews_service.entity.Review;
import com.healthcare.reviews_service.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public Review createReview(Review review) {
        if (review.getRating() < 1 || review.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }
        return reviewRepository.save(review);
    }

    public List<Review> getReviewsByDoctor(Long doctorId) {
        return reviewRepository.findByDoctorId(doctorId);
    }

    public List<Review> getReviewsByPatient(Long patientId) {
        return reviewRepository.findByPatientId(patientId);
    }

    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    }

    public Double getAverageRatingForDoctor(Long doctorId) {
        return reviewRepository.findAverageRatingByDoctorId(doctorId);
    }

    public Long getReviewCountForDoctor(Long doctorId) {
        return reviewRepository.countByDoctorId(doctorId);
    }

    public Review updateReview(Long id, Review updatedReview) {
        Review existing = reviewRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        if (updatedReview.getRating() != null) {
            if (updatedReview.getRating() < 1 || updatedReview.getRating() > 5) {
                throw new RuntimeException("Rating must be between 1 and 5");
            }
            existing.setRating(updatedReview.getRating());
        }

        if (updatedReview.getComment() != null) {
            existing.setComment(updatedReview.getComment());
        }

        return reviewRepository.save(existing);
    }

    public void deleteReview(Long id) {
        if (!reviewRepository.existsById(id)) {
            throw new RuntimeException("Review not found");
        }
        reviewRepository.deleteById(id);
    }
}