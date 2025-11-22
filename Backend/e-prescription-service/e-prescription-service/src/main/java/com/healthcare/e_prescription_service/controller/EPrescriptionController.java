package com.healthcare.e_prescription_service.controller;

import com.healthcare.e_prescription_service.entity.EPrescription;
import com.healthcare.e_prescription_service.service.EPrescriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/e-prescriptions")
@RequiredArgsConstructor
@Tag(name = "E-Prescription Service", description = "API for managing electronic prescriptions")
@SecurityRequirement(name = "bearerAuth")
public class EPrescriptionController {

    private final EPrescriptionService ePrescriptionService;

    @PostMapping
    @Operation(summary = "Create a new e-prescription", description = "Create a new electronic prescription for a patient")
    public ResponseEntity<EPrescription> createPrescription(@RequestBody EPrescription prescription) {
        EPrescription createdPrescription = ePrescriptionService.createPrescription(prescription);
        return ResponseEntity.ok(createdPrescription);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    @Operation(summary = "Get prescription by ID", description = "Retrieve a specific e-prescription by its ID")
    public ResponseEntity<EPrescription> getPrescriptionById(@Parameter(description = "Prescription ID") @PathVariable Long id) {
        return ePrescriptionService.getPrescriptionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    @Transactional(readOnly = true)
    @Operation(summary = "Get all prescriptions", description = "Retrieve all e-prescriptions")
    public ResponseEntity<List<EPrescription>> getAllPrescriptions() {
        List<EPrescription> prescriptions = ePrescriptionService.getAllPrescriptions();
        return ResponseEntity.ok(prescriptions);
    }

    @GetMapping("/appointment/{appointmentId}")
    @Transactional(readOnly = true)
    @Operation(summary = "Get prescriptions by appointment", description = "Get all prescriptions for a specific appointment")
    public ResponseEntity<List<EPrescription>> getPrescriptionsByAppointment(
            @Parameter(description = "Appointment ID") @PathVariable Long appointmentId) {
        List<EPrescription> prescriptions = ePrescriptionService.getPrescriptionsByAppointment(appointmentId);
        return ResponseEntity.ok(prescriptions);
    }

    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get prescriptions by doctor", description = "Get all prescriptions created by a specific doctor")
    public ResponseEntity<List<EPrescription>> getPrescriptionsByDoctor(
            @Parameter(description = "Doctor ID") @PathVariable Long doctorId) {
        List<EPrescription> prescriptions = ePrescriptionService.getPrescriptionsByDoctor(doctorId);
        return ResponseEntity.ok(prescriptions);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get prescriptions by patient", description = "Get all prescriptions for a specific patient")
    public ResponseEntity<List<EPrescription>> getPrescriptionsByPatient(
            @Parameter(description = "Patient ID") @PathVariable Long patientId) {
        List<EPrescription> prescriptions = ePrescriptionService.getPrescriptionsByPatient(patientId);
        return ResponseEntity.ok(prescriptions);
    }

    @GetMapping("/doctor/{doctorId}/patient/{patientId}")
    @Operation(summary = "Get prescriptions by doctor and patient", description = "Get prescriptions for a specific doctor-patient combination")
    public ResponseEntity<List<EPrescription>> getPrescriptionsByDoctorAndPatient(
            @Parameter(description = "Doctor ID") @PathVariable Long doctorId,
            @Parameter(description = "Patient ID") @PathVariable Long patientId) {
        List<EPrescription> prescriptions = ePrescriptionService.getPrescriptionsByDoctorAndPatient(doctorId, patientId);
        return ResponseEntity.ok(prescriptions);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update prescription", description = "Update an existing e-prescription")
    public ResponseEntity<EPrescription> updatePrescription(
            @Parameter(description = "Prescription ID") @PathVariable Long id,
            @RequestBody EPrescription prescription) {
        try {
            EPrescription updatedPrescription = ePrescriptionService.updatePrescription(id, prescription);
            return ResponseEntity.ok(updatedPrescription);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update prescription status", description = "Update the status of an e-prescription")
    public ResponseEntity<EPrescription> updatePrescriptionStatus(
            @Parameter(description = "Prescription ID") @PathVariable Long id,
            @Parameter(description = "New status") @RequestParam EPrescription.PrescriptionStatus status) {
        try {
            EPrescription updatedPrescription = ePrescriptionService.updatePrescriptionStatus(id, status);
            return ResponseEntity.ok(updatedPrescription);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete prescription", description = "Delete an e-prescription")
    public ResponseEntity<Void> deletePrescription(@Parameter(description = "Prescription ID") @PathVariable Long id) {
        try {
            ePrescriptionService.deletePrescription(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get prescriptions by status", description = "Get prescriptions filtered by status")
    public ResponseEntity<List<EPrescription>> getPrescriptionsByStatus(
            @Parameter(description = "Prescription Status") @PathVariable EPrescription.PrescriptionStatus status) {
        List<EPrescription> prescriptions = ePrescriptionService.getPrescriptionsByStatus(status);
        return ResponseEntity.ok(prescriptions);
    }
}