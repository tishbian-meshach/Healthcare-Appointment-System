package com.healthcare.medical_details_service.controller;

import com.healthcare.medical_details_service.entity.MedicalDetails;
import com.healthcare.medical_details_service.service.MedicalDetailsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/medical-details")
@RequiredArgsConstructor
@Tag(name = "Medical Details", description = "Medical details management API")
public class MedicalDetailsController {

    private final MedicalDetailsService medicalDetailsService;

    @PostMapping
    @Operation(summary = "Create medical details for a patient")
    public ResponseEntity<MedicalDetails> createMedicalDetails(@RequestBody MedicalDetails medicalDetails) {
        MedicalDetails created = medicalDetailsService.createMedicalDetails(medicalDetails);
        return ResponseEntity.ok(created);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get medical details by patient ID")
    public ResponseEntity<MedicalDetails> getMedicalDetailsByPatientId(@PathVariable Long patientId) {
        MedicalDetails medicalDetails = medicalDetailsService.getMedicalDetailsByPatientId(patientId);
        return ResponseEntity.ok(medicalDetails);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update medical details")
    public ResponseEntity<MedicalDetails> updateMedicalDetails(@PathVariable Long id, @RequestBody MedicalDetails medicalDetails) {
        MedicalDetails updated = medicalDetailsService.updateMedicalDetails(id, medicalDetails);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete medical details")
    public ResponseEntity<Void> deleteMedicalDetails(@PathVariable Long id) {
        medicalDetailsService.deleteMedicalDetails(id);
        return ResponseEntity.noContent().build();
    }
}