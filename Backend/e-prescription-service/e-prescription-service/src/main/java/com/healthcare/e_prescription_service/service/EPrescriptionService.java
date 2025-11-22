package com.healthcare.e_prescription_service.service;

import com.healthcare.e_prescription_service.entity.EPrescription;
import com.healthcare.e_prescription_service.repository.EPrescriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class EPrescriptionService {

    private final EPrescriptionRepository ePrescriptionRepository;

    public EPrescription createPrescription(EPrescription prescription) {
        prescription.setPrescriptionDate(LocalDateTime.now());
        prescription.setStatus(EPrescription.PrescriptionStatus.ACTIVE);
        return ePrescriptionRepository.save(prescription);
    }

    public Optional<EPrescription> getPrescriptionById(Long id) {
        return ePrescriptionRepository.findById(id);
    }

    public List<EPrescription> getPrescriptionsByAppointment(Long appointmentId) {
        return ePrescriptionRepository.findByAppointmentId(appointmentId);
    }

    public List<EPrescription> getPrescriptionsByDoctor(Long doctorId) {
        return ePrescriptionRepository.findByDoctorId(doctorId);
    }

    public List<EPrescription> getPrescriptionsByPatient(Long patientId) {
        return ePrescriptionRepository.findByPatientId(patientId);
    }

    public List<EPrescription> getPrescriptionsByDoctorAndPatient(Long doctorId, Long patientId) {
        return ePrescriptionRepository.findByDoctorIdAndPatientId(doctorId, patientId);
    }

    public List<EPrescription> getAllPrescriptions() {
        return ePrescriptionRepository.findAll();
    }

    public EPrescription updatePrescription(Long id, EPrescription updatedPrescription) {
        Optional<EPrescription> existingPrescription = ePrescriptionRepository.findById(id);
        if (existingPrescription.isPresent()) {
            EPrescription prescription = existingPrescription.get();
            prescription.setDiagnosis(updatedPrescription.getDiagnosis());
            prescription.setMedications(updatedPrescription.getMedications());
            prescription.setInstructions(updatedPrescription.getInstructions());
            prescription.setNotes(updatedPrescription.getNotes());
            prescription.setStatus(updatedPrescription.getStatus());
            return ePrescriptionRepository.save(prescription);
        }
        throw new RuntimeException("Prescription not found with id: " + id);
    }

    public EPrescription updatePrescriptionStatus(Long id, EPrescription.PrescriptionStatus status) {
        Optional<EPrescription> existingPrescription = ePrescriptionRepository.findById(id);
        if (existingPrescription.isPresent()) {
            EPrescription prescription = existingPrescription.get();
            prescription.setStatus(status);
            return ePrescriptionRepository.save(prescription);
        }
        throw new RuntimeException("Prescription not found with id: " + id);
    }

    public void deletePrescription(Long id) {
        if (!ePrescriptionRepository.existsById(id)) {
            throw new RuntimeException("Prescription not found with id: " + id);
        }
        ePrescriptionRepository.deleteById(id);
    }

    public List<EPrescription> getPrescriptionsByStatus(EPrescription.PrescriptionStatus status) {
        return ePrescriptionRepository.findByStatus(status);
    }
}