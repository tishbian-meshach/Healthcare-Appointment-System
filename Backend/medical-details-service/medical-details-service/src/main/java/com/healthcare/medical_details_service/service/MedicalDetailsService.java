package com.healthcare.medical_details_service.service;

import com.healthcare.medical_details_service.entity.MedicalDetails;
import com.healthcare.medical_details_service.repository.MedicalDetailsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MedicalDetailsService {

    private final MedicalDetailsRepository medicalDetailsRepository;

    public MedicalDetails createMedicalDetails(MedicalDetails medicalDetails) {
        if (medicalDetailsRepository.existsByPatientId(medicalDetails.getPatientId())) {
            throw new RuntimeException("Medical details already exist for this patient");
        }
        return medicalDetailsRepository.save(medicalDetails);
    }

    public MedicalDetails getMedicalDetailsByPatientId(Long patientId) {
        return medicalDetailsRepository.findByPatientId(patientId)
                .orElseThrow(() -> new RuntimeException("Medical details not found for patient"));
    }

    public MedicalDetails updateMedicalDetails(Long id, MedicalDetails updatedDetails) {
        MedicalDetails existing = medicalDetailsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medical details not found"));

        existing.setBloodGroup(updatedDetails.getBloodGroup());
        existing.setAllergies(updatedDetails.getAllergies());
        existing.setMedicalHistory(updatedDetails.getMedicalHistory());
        existing.setHeight(updatedDetails.getHeight());
        existing.setWeight(updatedDetails.getWeight());
        existing.setEmergencyContact(updatedDetails.getEmergencyContact());
        existing.setEmergencyPhone(updatedDetails.getEmergencyPhone());
        existing.setChronicConditions(updatedDetails.getChronicConditions());
        existing.setCurrentMedications(updatedDetails.getCurrentMedications());
        existing.setInsuranceProvider(updatedDetails.getInsuranceProvider());
        existing.setInsuranceNumber(updatedDetails.getInsuranceNumber());

        return medicalDetailsRepository.save(existing);
    }

    public void deleteMedicalDetails(Long id) {
        if (!medicalDetailsRepository.existsById(id)) {
            throw new RuntimeException("Medical details not found");
        }
        medicalDetailsRepository.deleteById(id);
    }
}