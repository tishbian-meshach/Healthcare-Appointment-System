package com.healthcare.reviews_service.controller;

import com.healthcare.reviews_service.entity.Review;
import com.healthcare.reviews_service.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Doctor review and rating management API")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @Operation(summary = "Create a new review for a doctor")
    public ResponseEntity<Review> createReview(@RequestBody Review review) {
        Review created = reviewService.createReview(review);
        return ResponseEntity.ok(created);
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get all reviews for a specific doctor")
    public ResponseEntity<List<Review>> getReviewsByDoctor(@PathVariable Long doctorId) {
        List<Review> reviews = reviewService.getReviewsByDoctor(doctorId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get all reviews by a specific patient")
    public ResponseEntity<List<Review>> getReviewsByPatient(@PathVariable Long patientId) {
        List<Review> reviews = reviewService.getReviewsByPatient(patientId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping
    @Operation(summary = "Get all reviews")
    public ResponseEntity<List<Review>> getAllReviews() {
        List<Review> reviews = reviewService.getAllReviews();
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/doctor/{doctorId}/rating")
    @Operation(summary = "Get average rating for a doctor")
    public ResponseEntity<Double> getAverageRating(@PathVariable Long doctorId) {
        Double averageRating = reviewService.getAverageRatingForDoctor(doctorId);
        return ResponseEntity.ok(averageRating != null ? averageRating : 0.0);
    }

    @GetMapping("/doctor/{doctorId}/count")
    @Operation(summary = "Get review count for a doctor")
    public ResponseEntity<Long> getReviewCount(@PathVariable Long doctorId) {
        Long count = reviewService.getReviewCountForDoctor(doctorId);
        return ResponseEntity.ok(count);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a review")
    public ResponseEntity<Review> updateReview(@PathVariable Long id, @RequestBody Review review) {
        Review updated = reviewService.updateReview(id, review);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a review")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}