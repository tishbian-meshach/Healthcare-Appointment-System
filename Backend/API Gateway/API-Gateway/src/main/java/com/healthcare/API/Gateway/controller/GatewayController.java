package com.healthcare.API.Gateway.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

@RestController
@RequestMapping("/api")
@Tag(name = "Healthcare Services", description = "Unified API endpoints for all healthcare microservices")
public class GatewayController {

    @Autowired
    private WebClient.Builder webClientBuilder;

    // DOCTOR SERVICE ENDPOINTS
    @GetMapping("/doctors")
    @Operation(summary = "Get all doctors", description = "Retrieve a list of all doctors")
    public ResponseEntity<?> getAllDoctors() {
        return proxyToService("doctors-service", "/doctors");
    }

    @GetMapping("/doctors/availability/{specialization}")
    @Operation(summary = "Get doctors by specialization", description = "Find available doctors by their specialization")
    public ResponseEntity<?> getDoctorsBySpecialization(
            @Parameter(description = "Medical specialization") @PathVariable String specialization) {
        return proxyToService("doctors-service", "/doctors/availability/" + specialization);
    }

    @PostMapping("/patients/register")
    @Operation(summary = "Register new patient", description = "Register a new patient in the system")
    public ResponseEntity<?> registerPatient(@RequestBody Object patientData) {
        return proxyToService("patients-service", "/patients/register", patientData);
    }

    @PostMapping("/patients/login")
    @Operation(summary = "Patient login", description = "Authenticate patient login")
    public ResponseEntity<?> patientLogin(@RequestBody Object loginData) {
        return proxyToService("patients-service", "/patients/login", loginData);
    }

    @PostMapping("/doctors/register")
    @Operation(summary = "Register new doctor", description = "Register a new doctor in the system")
    public ResponseEntity<?> registerDoctor(@RequestBody Object doctorData) {
        return proxyToService("doctors-service", "/doctors/register", doctorData);
    }

    @PostMapping("/doctors/login")
    @Operation(summary = "Doctor login", description = "Authenticate doctor login")
    public ResponseEntity<?> doctorLogin(@RequestBody Object loginData) {
        return proxyToService("doctors-service", "/doctors/login", loginData);
    }

    @PutMapping("/doctors/availability/{id}")
    @Operation(summary = "Update doctor availability", description = "Update availability status of a doctor")
    public ResponseEntity<?> updateDoctorAvailability(
            @Parameter(description = "Doctor ID") @PathVariable Long id,
            @RequestBody Object availabilityData) {
        return proxyToService("doctors-service", "/doctors/availability/" + id, availabilityData);
    }

    @GetMapping("/doctors/{id}")
    @Operation(summary = "Get doctor by ID", description = "Retrieve a specific doctor by their ID")
    public ResponseEntity<?> getDoctorById(@Parameter(description = "Doctor ID") @PathVariable Long id) {
        return proxyToService("doctors-service", "/doctors/" + id);
    }

    @PutMapping("/doctors/{id}")
    @Operation(summary = "Update doctor details", description = "Update all details of a specific doctor")
    public ResponseEntity<?> updateDoctor(
            @Parameter(description = "Doctor ID") @PathVariable Long id,
            @RequestBody Object doctorData) {
        return proxyToService("doctors-service", "/doctors/" + id, doctorData);
    }

    @DeleteMapping("/doctors/{id}")
    @Operation(summary = "Delete doctor", description = "Delete a doctor from the system")
    public ResponseEntity<?> deleteDoctor(@Parameter(description = "Doctor ID") @PathVariable Long id) {
        return proxyToService("doctors-service", "/doctors/" + id, "DELETE");
    }

    // PATIENT SERVICE ENDPOINTS
    @GetMapping("/patients")
    @Operation(summary = "Get all patients", description = "Retrieve a list of all patients")
    public ResponseEntity<?> getAllPatients() {
        return proxyToService("patients-service", "/patients");
    }

    @PostMapping("/patients")
    @Operation(summary = "Create new patient", description = "Create a new patient in the system")
    public ResponseEntity<?> createPatient(@RequestBody Object patientData) {
        return proxyToService("patients-service", "/patients", patientData);
    }

    @GetMapping("/patients/{id}")
    @Operation(summary = "Get patient by ID", description = "Retrieve a specific patient by their ID")
    public ResponseEntity<?> getPatientById(@Parameter(description = "Patient ID") @PathVariable Long id) {
        return proxyToService("patients-service", "/patients/" + id);
    }

    @PutMapping("/patients/{id}")
    @Operation(summary = "Update patient details", description = "Update all details of a specific patient")
    public ResponseEntity<?> updatePatient(
            @Parameter(description = "Patient ID") @PathVariable Long id,
            @RequestBody Object patientData) {
        return proxyToService("patients-service", "/patients/" + id, patientData);
    }

    @DeleteMapping("/patients/{id}")
    @Operation(summary = "Delete patient", description = "Delete a patient from the system")
    public ResponseEntity<?> deletePatient(@Parameter(description = "Patient ID") @PathVariable Long id) {
        return proxyToService("patients-service", "/patients/" + id, "DELETE");
    }

    // Removed patient login endpoint as it doesn't exist in the service

    // APPOINTMENT SERVICE ENDPOINTS
    @GetMapping("/appointments")
    @Operation(summary = "Get all appointments", description = "Retrieve a list of all appointments")
    public ResponseEntity<?> getAllAppointments() {
        return proxyToService("appointments-service", "/appointments");
    }

    @PostMapping("/appointments/book")
    @Operation(summary = "Book appointment", description = "Book a new appointment")
    public ResponseEntity<?> bookAppointment(@RequestBody Object appointmentData) {
        return proxyToService("appointments-service", "/appointments/book", appointmentData);
    }

    @GetMapping("/appointments/patient/{id}")
    @Operation(summary = "Get appointments by patient", description = "Get all appointments for a specific patient")
    public ResponseEntity<?> getAppointmentsByPatient(
            @Parameter(description = "Patient ID") @PathVariable Long id) {
        return proxyToService("appointments-service", "/appointments/patient/" + id);
    }

    @GetMapping("/appointments/doctor/{id}")
    @Operation(summary = "Get appointments by doctor", description = "Get all appointments for a specific doctor")
    public ResponseEntity<?> getAppointmentsByDoctor(
            @Parameter(description = "Doctor ID") @PathVariable Long id) {
        return proxyToService("appointments-service", "/appointments/doctor/" + id);
    }

    @PutMapping("/appointments/update/{id}")
    @Operation(summary = "Update appointment status", description = "Update the status of an appointment")
    public ResponseEntity<?> updateAppointment(
            @Parameter(description = "Appointment ID") @PathVariable Long id,
            @Parameter(description = "New status") @RequestParam String status) {
        return proxyToService("appointments-service", "/appointments/update/" + id + "?status=" + status, "PUT");
    }

    // MEDICAL DETAILS SERVICE ENDPOINTS
    @GetMapping("/medical-details/patient/{patientId}")
    @Operation(summary = "Get medical details by patient", description = "Retrieve medical details for a specific patient")
    public ResponseEntity<?> getMedicalDetailsByPatient(@Parameter(description = "Patient ID") @PathVariable Long patientId) {
        return proxyToService("medical-details-service", "/medical-details/patient/" + patientId);
    }

    @PostMapping("/medical-details")
    @Operation(summary = "Create medical details", description = "Create new medical details record")
    public ResponseEntity<?> createMedicalDetails(@RequestBody Object medicalData) {
        return proxyToService("medical-details-service", "/medical-details", medicalData, "POST");
    }

    @PutMapping("/medical-details/{id}")
    @Operation(summary = "Update medical details", description = "Update medical details for a specific record")
    public ResponseEntity<?> updateMedicalDetails(
            @Parameter(description = "Medical Details ID") @PathVariable Long id,
            @RequestBody Object medicalData) {
        return proxyToService("medical-details-service", "/medical-details/" + id, medicalData, "PUT");
    }

    @DeleteMapping("/medical-details/{id}")
    @Operation(summary = "Delete medical details", description = "Delete medical details record")
    public ResponseEntity<?> deleteMedicalDetails(@Parameter(description = "Medical Details ID") @PathVariable Long id) {
        return proxyToService("medical-details-service", "/medical-details/" + id, "DELETE");
    }

    // REVIEWS SERVICE ENDPOINTS
    @GetMapping("/reviews/doctor/{doctorId}")
    @Operation(summary = "Get reviews by doctor", description = "Retrieve all reviews for a specific doctor")
    public ResponseEntity<?> getReviewsByDoctor(@Parameter(description = "Doctor ID") @PathVariable Long doctorId) {
        return proxyToService("reviews-service", "/reviews/doctor/" + doctorId);
    }

    @PostMapping("/reviews")
    @Operation(summary = "Create review", description = "Create a new review for a doctor")
    public ResponseEntity<?> createReview(@RequestBody Object reviewData) {
        return proxyToService("reviews-service", "/reviews", reviewData);
    }

    @PutMapping("/reviews/{id}")
    @Operation(summary = "Update review", description = "Update an existing review")
    public ResponseEntity<?> updateReview(
            @Parameter(description = "Review ID") @PathVariable Long id,
            @RequestBody Object reviewData) {
        return proxyToService("reviews-service", "/reviews/" + id, reviewData, "PUT");
    }

    @DeleteMapping("/reviews/{id}")
    @Operation(summary = "Delete review", description = "Delete a review")
    public ResponseEntity<?> deleteReview(@Parameter(description = "Review ID") @PathVariable Long id) {
        return proxyToService("reviews-service", "/reviews/" + id, "DELETE");
    }

    // NOTIFICATIONS SERVICE ENDPOINTS
    @GetMapping("/notifications/patient/{patientId}")
    @Operation(summary = "Get notifications by patient", description = "Retrieve all notifications for a specific patient")
    public ResponseEntity<?> getNotificationsByPatient(@Parameter(description = "Patient ID") @PathVariable Long patientId) {
        return proxyToService("notifications-service", "/notifications/patient/" + patientId);
    }

    @GetMapping("/notifications/doctor/{doctorId}")
    @Operation(summary = "Get notifications by doctor", description = "Retrieve all notifications for a specific doctor")
    public ResponseEntity<?> getNotificationsByDoctor(@Parameter(description = "Doctor ID") @PathVariable Long doctorId) {
        return proxyToService("notifications-service", "/notifications/doctor/" + doctorId);
    }

    @PostMapping("/notifications/appointment")
    @Operation(summary = "Create appointment notification", description = "Create a new appointment notification")
    public ResponseEntity<?> createAppointmentNotification(@RequestBody Object notificationData) {
        return proxyToService("notifications-service", "/notifications/appointment", notificationData, "POST");
    }

    @PostMapping("/notifications/email/patient/appointment-confirmation")
    @Operation(summary = "Send patient appointment confirmation email", description = "Send confirmation email to patient")
    public ResponseEntity<?> sendPatientAppointmentConfirmation(@RequestBody Object emailData) {
        return proxyToService("notifications-service", "/notifications/email/patient/appointment-confirmation", emailData, "POST");
    }

    @PostMapping("/notifications/email/doctor/appointment-confirmation")
    @Operation(summary = "Send doctor appointment confirmation email", description = "Send confirmation email to doctor")
    public ResponseEntity<?> sendDoctorAppointmentConfirmation(@RequestBody Object emailData) {
        return proxyToService("notifications-service", "/notifications/email/doctor/appointment-confirmation", emailData, "POST");
    }

    @PostMapping("/notifications/email/patient/appointment-completion")
    @Operation(summary = "Send patient appointment completion email", description = "Send completion email to patient")
    public ResponseEntity<?> sendPatientAppointmentCompletion(
            @RequestParam String patientEmail,
            @RequestParam String patientName,
            @RequestParam String doctorName,
            @RequestParam String date,
            @RequestParam String time) {
        return proxyToService("notifications-service", "/notifications/email/patient/appointment-completion?patientEmail=" + patientEmail + "&patientName=" + patientName + "&doctorName=" + doctorName + "&date=" + date + "&time=" + time, "POST");
    }

    @PostMapping("/notifications/email/doctor/appointment-completion")
    @Operation(summary = "Send doctor appointment completion email", description = "Send completion email to doctor")
    public ResponseEntity<?> sendDoctorAppointmentCompletion(
            @RequestParam String doctorEmail,
            @RequestParam String doctorName,
            @RequestParam String patientName,
            @RequestParam String date,
            @RequestParam String time) {
        return proxyToService("notifications-service", "/notifications/email/doctor/appointment-completion?doctorEmail=" + doctorEmail + "&doctorName=" + doctorName + "&patientName=" + patientName + "&date=" + date + "&time=" + time, "POST");
    }

    // PAYMENT SERVICE ENDPOINTS
    @PostMapping("/payments/create-intent")
    @Operation(summary = "Create payment intent", description = "Create a new payment intent for doctor consultation")
    public ResponseEntity<?> createPaymentIntent(@RequestBody Object paymentData) {
        return proxyToService("payment-service", "/payments/create-intent", paymentData);
    }

    @PostMapping("/payments/confirm/{paymentIntentId}")
    @Operation(summary = "Confirm payment", description = "Confirm a payment after successful Stripe payment")
    public ResponseEntity<?> confirmPayment(@Parameter(description = "Stripe Payment Intent ID") @PathVariable String paymentIntentId) {
        return proxyToService("payment-service", "/payments/confirm/" + paymentIntentId, "POST");
    }

    @GetMapping("/payments/{id}")
    @Operation(summary = "Get payment by ID", description = "Retrieve payment details by ID")
    public ResponseEntity<?> getPaymentById(@Parameter(description = "Payment ID") @PathVariable Long id) {
        return proxyToService("payment-service", "/payments/" + id);
    }

    @GetMapping("/payments/patient/{patientId}")
    @Operation(summary = "Get payments by patient", description = "Get all payments for a specific patient")
    public ResponseEntity<?> getPaymentsByPatient(@Parameter(description = "Patient ID") @PathVariable Long patientId) {
        return proxyToService("payment-service", "/payments/patient/" + patientId);
    }

    @GetMapping("/payments/doctor/{doctorId}")
    @Operation(summary = "Get payments by doctor", description = "Get all payments for a specific doctor")
    public ResponseEntity<?> getPaymentsByDoctor(@Parameter(description = "Doctor ID") @PathVariable Long doctorId) {
        return proxyToService("payment-service", "/payments/doctor/" + doctorId);
    }

    @GetMapping("/payments/status/{status}")
    @Operation(summary = "Get payments by status", description = "Get payments filtered by status")
    public ResponseEntity<?> getPaymentsByStatus(@Parameter(description = "Payment Status") @PathVariable String status) {
        return proxyToService("payment-service", "/payments/status/" + status);
    }

    @PostMapping("/payments/{id}/refund")
    @Operation(summary = "Refund payment", description = "Refund a completed payment")
    public ResponseEntity<?> refundPayment(@Parameter(description = "Payment ID") @PathVariable Long id) {
        return proxyToService("payment-service", "/payments/" + id + "/refund", "POST");
    }

    // VIDEO CALL SERVICE ENDPOINTS
    @PostMapping("/video-calls/create")
    @Operation(summary = "Create video call", description = "Create a new video call session")
    public ResponseEntity<?> createVideoCall(
            @Parameter(description = "Appointment ID") @RequestParam Long appointmentId,
            @Parameter(description = "Doctor ID") @RequestParam Long doctorId,
            @Parameter(description = "Patient ID") @RequestParam Long patientId) {
        return proxyToService("video-call-service", "/api/video-calls/create?appointmentId=" + appointmentId + "&doctorId=" + doctorId + "&patientId=" + patientId, "POST");
    }

    @GetMapping("/video-calls/{videoCallId}")
    @Operation(summary = "Get video call by ID", description = "Retrieve video call details by ID")
    public ResponseEntity<?> getVideoCall(@Parameter(description = "Video Call ID") @PathVariable String videoCallId) {
        return proxyToService("video-call-service", "/api/video-calls/" + videoCallId);
    }

    @GetMapping("/video-calls/appointment/{appointmentId}")
    @Operation(summary = "Get video call by appointment", description = "Get video call for a specific appointment")
    public ResponseEntity<?> getVideoCallByAppointment(@Parameter(description = "Appointment ID") @PathVariable Long appointmentId) {
        return proxyToService("video-call-service", "/api/video-calls/appointment/" + appointmentId);
    }

    @PutMapping("/video-calls/{videoCallId}/status")
    @Operation(summary = "Update video call status", description = "Update the status of a video call")
    public ResponseEntity<?> updateVideoCallStatus(
            @Parameter(description = "Video Call ID") @PathVariable String videoCallId,
            @Parameter(description = "New Status") @RequestParam String status) {
        return proxyToService("video-call-service", "/api/video-calls/" + videoCallId + "/status?status=" + status, "PUT");
    }

    @PutMapping("/video-calls/{videoCallId}/start")
    @Operation(summary = "Start video call", description = "Start a video call session")
    public ResponseEntity<?> startVideoCall(@Parameter(description = "Video Call ID") @PathVariable String videoCallId) {
        return proxyToService("video-call-service", "/api/video-calls/" + videoCallId + "/start", "PUT");
    }

    @PutMapping("/video-calls/{videoCallId}/end")
    @Operation(summary = "End video call", description = "End a video call session")
    public ResponseEntity<?> endVideoCall(@Parameter(description = "Video Call ID") @PathVariable String videoCallId) {
        return proxyToService("video-call-service", "/api/video-calls/" + videoCallId + "/end", "PUT");
    }

    // E-PRESCRIPTION SERVICE ENDPOINTS
    @PostMapping("/e-prescriptions")
    @Operation(summary = "Create a new e-prescription", description = "Create a new electronic prescription")
    public ResponseEntity<?> createPrescription(@RequestBody Object prescriptionData) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions", prescriptionData);
    }

    @GetMapping("/e-prescriptions/{id}")
    @Operation(summary = "Get prescription by ID", description = "Retrieve a specific e-prescription by its ID")
    public ResponseEntity<?> getPrescriptionById(@Parameter(description = "Prescription ID") @PathVariable Long id) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/" + id);
    }

    @GetMapping("/e-prescriptions")
    @Operation(summary = "Get all prescriptions", description = "Retrieve all e-prescriptions")
    public ResponseEntity<?> getAllPrescriptions() {
        return proxyToService("e-prescription-service", "/api/e-prescriptions");
    }

    @GetMapping("/e-prescriptions/appointment/{appointmentId}")
    @Operation(summary = "Get prescriptions by appointment", description = "Get all prescriptions for a specific appointment")
    public ResponseEntity<?> getPrescriptionsByAppointment(
            @Parameter(description = "Appointment ID") @PathVariable Long appointmentId) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/appointment/" + appointmentId);
    }

    @GetMapping("/e-prescriptions/doctor/{doctorId}")
    @Operation(summary = "Get prescriptions by doctor", description = "Get all prescriptions created by a specific doctor")
    public ResponseEntity<?> getPrescriptionsByDoctor(
            @Parameter(description = "Doctor ID") @PathVariable Long doctorId) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/doctor/" + doctorId);
    }

    @GetMapping("/e-prescriptions/patient/{patientId}")
    @Operation(summary = "Get prescriptions by patient", description = "Get all prescriptions for a specific patient")
    public ResponseEntity<?> getPrescriptionsByPatient(
            @Parameter(description = "Patient ID") @PathVariable Long patientId) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/patient/" + patientId);
    }

    @PutMapping("/e-prescriptions/{id}")
    @Operation(summary = "Update prescription", description = "Update an existing e-prescription")
    public ResponseEntity<?> updatePrescription(
            @Parameter(description = "Prescription ID") @PathVariable Long id,
            @RequestBody Object prescriptionData) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/" + id, prescriptionData, "PUT");
    }

    @PutMapping("/e-prescriptions/{id}/status")
    @Operation(summary = "Update prescription status", description = "Update the status of an e-prescription")
    public ResponseEntity<?> updatePrescriptionStatus(
            @Parameter(description = "Prescription ID") @PathVariable Long id,
            @Parameter(description = "New status") @RequestParam String status) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/" + id + "/status?status=" + status, "PUT");
    }

    @DeleteMapping("/e-prescriptions/{id}")
    @Operation(summary = "Delete prescription", description = "Delete an e-prescription")
    public ResponseEntity<?> deletePrescription(@Parameter(description = "Prescription ID") @PathVariable Long id) {
        return proxyToService("e-prescription-service", "/api/e-prescriptions/" + id, "DELETE");
    }

    // AI ASSISTANCE SERVICE ENDPOINTS
    @PostMapping("/ai/consult")
    @Operation(summary = "AI Doctor Consultation", description = "Get AI-powered medical consultation")
    public ResponseEntity<?> aiDoctorConsultation(@RequestBody Object consultationData) {
        return proxyToService("ai-assistance-service", "/api/ai/consult", consultationData);
    }

    @PostMapping("/ai/assist")
    @Operation(summary = "AI General Assistance", description = "Get AI assistance for healthcare queries")
    public ResponseEntity<?> aiGeneralAssistance(@RequestBody Object assistanceData) {
        return proxyToService("ai-assistance-service", "/api/ai/assist", assistanceData);
    }

    @GetMapping("/ai/tools/doctors/{specialization}")
    @Operation(summary = "Get Doctors by Specialization", description = "Find doctors by medical specialty")
    public ResponseEntity<?> getDoctorsBySpecializationTool(@PathVariable String specialization) {
        return proxyToService("ai-assistance-service", "/api/ai/tools/doctors/" + specialization);
    }

    @GetMapping("/ai/tools/appointments/patient/{patientId}")
    @Operation(summary = "Get Patient Appointments", description = "Get appointments for a patient")
    public ResponseEntity<?> getPatientAppointmentsTool(@PathVariable Long patientId) {
        return proxyToService("ai-assistance-service", "/api/ai/tools/appointments/patient/" + patientId);
    }

    @GetMapping("/ai/tools/appointments/doctor/{doctorId}")
    @Operation(summary = "Get Doctor Appointments", description = "Get appointments for a doctor")
    public ResponseEntity<?> getDoctorAppointmentsTool(@PathVariable Long doctorId) {
        return proxyToService("ai-assistance-service", "/api/ai/tools/appointments/doctor/" + doctorId);
    }

    @PostMapping("/ai/tools/appointments/book")
    @Operation(summary = "Book Appointment via AI", description = "Book an appointment through AI assistance")
    public ResponseEntity<?> bookAppointmentViaAi(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam String date,
            @RequestParam String time) {
        return proxyToService("ai-assistance-service", "/api/ai/tools/appointments/book?patientId=" + patientId + "&doctorId=" + doctorId + "&date=" + date + "&time=" + time, "POST");
    }

    // General email notification endpoint
    @PostMapping("/notifications/email/general")
    @Operation(summary = "Send general email notification", description = "Send a custom email notification to any recipient")
    public ResponseEntity<?> sendGeneralEmailNotification(
            @RequestParam String recipientEmail,
            @RequestParam String subject,
            @RequestParam String message) {
        return proxyToService("notifications-service", "/notifications/email/general?recipientEmail=" + recipientEmail + "&subject=" + subject + "&message=" + message, "POST");
    }

    private ResponseEntity<?> proxyToService(String serviceName, String path) {
        try {
            Object response = webClientBuilder.build()
                .get()
                .uri("lb://" + serviceName + path)
                .retrieve()
                .bodyToMono(Object.class)
                .block();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error calling " + serviceName + ": " + e.getMessage());
        }
    }

    private ResponseEntity<?> proxyToService(String serviceName, String path, String method) {
        try {
            Object response;
            if ("DELETE".equals(method)) {
                response = webClientBuilder.build()
                    .delete()
                    .uri("lb://" + serviceName + path)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            } else if ("PUT".equals(method)) {
                response = webClientBuilder.build()
                    .put()
                    .uri("lb://" + serviceName + path)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            } else {
                response = webClientBuilder.build()
                    .get()
                    .uri("lb://" + serviceName + path)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error calling " + serviceName + ": " + e.getMessage());
        }
    }

    private ResponseEntity<?> proxyToService(String serviceName, String path, Object body) {
        try {
            Object response = webClientBuilder.build()
                .post()
                .uri("lb://" + serviceName + path)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Object.class)
                .block();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error calling " + serviceName + ": " + e.getMessage());
        }
    }

    private ResponseEntity<?> proxyToService(String serviceName, String path, Object body, String method) {
        try {
            Object response;
            if ("PUT".equals(method)) {
                response = webClientBuilder.build()
                    .put()
                    .uri("lb://" + serviceName + path)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            } else if ("POST".equals(method)) {
                response = webClientBuilder.build()
                    .post()
                    .uri("lb://" + serviceName + path)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            } else {
                response = webClientBuilder.build()
                    .put()
                    .uri("lb://" + serviceName + path)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error calling " + serviceName + ": " + e.getMessage());
        }
    }
}