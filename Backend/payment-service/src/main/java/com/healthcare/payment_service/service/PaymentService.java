package com.healthcare.payment_service.service;

import com.healthcare.payment_service.entity.Payment;
import com.healthcare.payment_service.repository.PaymentRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;

    @Value("${stripe.api.key}")
    private String stripeApiKey;

    public Payment createPaymentIntent(Long patientId, Long doctorId, BigDecimal amount) throws StripeException {
        // Set Stripe API key
        Stripe.apiKey = stripeApiKey;

        // Convert amount to cents (Stripe expects amounts in the smallest currency unit)
        long amountInCents = amount.multiply(BigDecimal.valueOf(100)).longValue();

        // Create PaymentIntent parameters
        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amountInCents)
                .setCurrency("usd")
                .setAutomaticPaymentMethods(
                        PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                .setEnabled(true)
                                .build()
                )
                .build();

        // Create PaymentIntent with Stripe
        PaymentIntent paymentIntent = PaymentIntent.create(params);

        // Create payment record in database
        Payment payment = new Payment();
        payment.setPatientId(patientId);
        payment.setDoctorId(doctorId);
        payment.setAmount(amount);
        payment.setCurrency("USD");
        payment.setStatus("PENDING");
        payment.setStripePaymentIntentId(paymentIntent.getId());
        payment.setClientSecret(paymentIntent.getClientSecret());

        return paymentRepository.save(payment);
    }

    public Payment confirmPayment(String paymentIntentId) throws StripeException {
        // Set Stripe API key
        Stripe.apiKey = stripeApiKey;

        // Retrieve PaymentIntent from Stripe
        PaymentIntent paymentIntent = PaymentIntent.retrieve(paymentIntentId);

        // Find payment record
        Optional<Payment> paymentOpt = paymentRepository.findByStripePaymentIntentId(paymentIntentId);
        if (paymentOpt.isEmpty()) {
            throw new RuntimeException("Payment record not found");
        }

        Payment payment = paymentOpt.get();

        // Update status based on PaymentIntent status
        if ("succeeded".equals(paymentIntent.getStatus())) {
            payment.setStatus("COMPLETED");
            // Get the charge ID from the charges data
            if (paymentIntent.getCharges() != null && !paymentIntent.getCharges().getData().isEmpty()) {
                payment.setStripeChargeId(paymentIntent.getCharges().getData().get(0).getId());
            }
        } else if ("canceled".equals(paymentIntent.getStatus())) {
            payment.setStatus("CANCELLED");
        } else {
            payment.setStatus("FAILED");
        }

        return paymentRepository.save(payment);
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public List<Payment> getPaymentsByPatientId(Long patientId) {
        return paymentRepository.findByPatientId(patientId);
    }

    public List<Payment> getPaymentsByDoctorId(Long doctorId) {
        return paymentRepository.findByDoctorId(doctorId);
    }

    public List<Payment> getPaymentsByStatus(String status) {
        return paymentRepository.findByStatus(status);
    }

    public Payment refundPayment(Long paymentId) throws StripeException {
        Payment payment = getPaymentById(paymentId);

        if (!"COMPLETED".equals(payment.getStatus())) {
            throw new RuntimeException("Only completed payments can be refunded");
        }

        // Set Stripe API key
        Stripe.apiKey = stripeApiKey;

        // Create refund using Stripe API
        com.stripe.model.Refund.create(
                com.stripe.param.RefundCreateParams.builder()
                        .setCharge(payment.getStripeChargeId())
                        .build()
        );

        payment.setStatus("REFUNDED");
        return paymentRepository.save(payment);
    }
}