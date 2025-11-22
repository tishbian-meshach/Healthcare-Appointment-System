package com.healthcare.ai_assistance_service.controller;

import com.healthcare.ai_assistance_service.dto.AiResponse;
import com.healthcare.ai_assistance_service.dto.AssistanceRequest;
import com.healthcare.ai_assistance_service.dto.DoctorConsultationRequest;
import com.healthcare.ai_assistance_service.service.AiAssistanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * AI Assistance Controller
 * Provides endpoints for AI-powered healthcare consultations and assistance
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Tag(name = "AI Assistance", description = "AI-powered healthcare consultation and assistance services")
public class AiAssistanceController {

    private final AiAssistanceService aiAssistanceService;

    @PostMapping("/consult")
    @Operation(summary = "AI Doctor Consultation", description = "Get AI-powered medical consultation based on symptoms and patient information")
    public ResponseEntity<AiResponse> consultDoctor(@RequestBody DoctorConsultationRequest request) {
        AiResponse response = aiAssistanceService.consultDoctor(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/assist")
    @Operation(summary = "General AI Assistance", description = "Get AI assistance for healthcare-related queries with tool calling capabilities")
    public ResponseEntity<AiResponse> provideAssistance(@RequestBody AssistanceRequest request) {
        AiResponse response = aiAssistanceService.provideAssistance(request);
        return ResponseEntity.ok(response);
    }

    // Tool calling endpoints (can be called by the AI or directly)
    @GetMapping("/tools/doctors/{specialization}")
    @Operation(summary = "Get Doctors by Specialization", description = "Find available doctors by medical specialty")
    public ResponseEntity<String> getDoctorsBySpecialization(@PathVariable String specialization) {
        String result = aiAssistanceService.getDoctorsBySpecialization(specialization);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/tools/appointments/patient/{patientId}")
    @Operation(summary = "Get Appointments by Patient", description = "Get all appointments for a specific patient")
    public ResponseEntity<String> getAppointmentsByPatient(@PathVariable Long patientId) {
        String result = aiAssistanceService.getAppointmentsByPatient(patientId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/tools/appointments/doctor/{doctorId}")
    @Operation(summary = "Get Appointments by Doctor", description = "Get all appointments for a specific doctor")
    public ResponseEntity<String> getAppointmentsByDoctor(@PathVariable Long doctorId) {
        String result = aiAssistanceService.getAppointmentsByDoctor(doctorId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/tools/appointments/book")
    @Operation(summary = "Book Appointment", description = "Book a new appointment")
    public ResponseEntity<String> bookAppointment(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam String date,
            @RequestParam String time) {
        String result = aiAssistanceService.bookAppointment(patientId, doctorId, date, time);
        return ResponseEntity.ok(result);
    }
}