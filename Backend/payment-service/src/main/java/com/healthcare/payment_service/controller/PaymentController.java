package com.healthcare.payment_service.controller;

import com.healthcare.payment_service.entity.Payment;
import com.healthcare.payment_service.service.PaymentService;
import com.stripe.exception.StripeException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Payments", description = "Payment processing and management API")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-intent")
    @Operation(summary = "Create a payment intent for a doctor consultation")
    public ResponseEntity<?> createPaymentIntent(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam BigDecimal amount) {
        log.info("Creating payment intent for patientId={}, doctorId={}, amount={}", patientId, doctorId, amount);
        try {
            Payment payment = paymentService.createPaymentIntent(patientId, doctorId, amount);
            log.info("Successfully created payment intent: {}", payment.getStripePaymentIntentId());
            return ResponseEntity.ok(payment);
        } catch (StripeException e) {
            log.error("Stripe error creating payment intent", e);
            return ResponseEntity.status(500).body("Stripe error: " + e.getMessage());
        } catch (Exception e) {
            log.error("Error creating payment intent", e);
            return ResponseEntity.status(500).body("Error creating payment intent: " + e.getMessage());
        }
    }

    @PostMapping("/confirm/{paymentIntentId}")
    @Operation(summary = "Confirm a payment after successful Stripe payment")
    public ResponseEntity<Payment> confirmPayment(@PathVariable String paymentIntentId) throws StripeException {
        Payment payment = paymentService.confirmPayment(paymentIntentId);
        return ResponseEntity.ok(payment);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get payment details by ID")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
        Payment payment = paymentService.getPaymentById(id);
        return ResponseEntity.ok(payment);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get all payments for a patient")
    public ResponseEntity<List<Payment>> getPaymentsByPatientId(@PathVariable Long patientId) {
        List<Payment> payments = paymentService.getPaymentsByPatientId(patientId);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get payments for a specific doctor")
    public ResponseEntity<List<Payment>> getPaymentsByDoctorId(@PathVariable Long doctorId) {
        List<Payment> payments = paymentService.getPaymentsByDoctorId(doctorId);
        return ResponseEntity.ok(payments);
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get payments by status")
    public ResponseEntity<List<Payment>> getPaymentsByStatus(@PathVariable String status) {
        List<Payment> payments = paymentService.getPaymentsByStatus(status);
        return ResponseEntity.ok(payments);
    }

    @PostMapping("/{id}/refund")
    @Operation(summary = "Refund a completed payment")
    public ResponseEntity<Payment> refundPayment(@PathVariable Long id) throws StripeException {
        Payment payment = paymentService.refundPayment(id);
        return ResponseEntity.ok(payment);
    }
}