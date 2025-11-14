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
@Tag(name = "Healthcare Services", description = "Unified API endpoints for Doctor, Patient, and Appointment services")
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
        return proxyToService("appointments-service", "/appointments/update/" + id + "?status=" + status);
    }

    private ResponseEntity<?> proxyToService(String serviceName, String path) {
        try {
            Object response = webClientBuilder.build()
                .get()
                .uri("lb://" + serviceName + "/api" + path)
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
                    .uri("lb://" + serviceName + "/api" + path)
                    .retrieve()
                    .bodyToMono(Object.class)
                    .block();
            } else {
                response = webClientBuilder.build()
                    .get()
                    .uri("lb://" + serviceName + "/api" + path)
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
                .put()
                .uri("lb://" + serviceName + "/api" + path)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Object.class)
                .block();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error calling " + serviceName + ": " + e.getMessage());
        }
    }
}