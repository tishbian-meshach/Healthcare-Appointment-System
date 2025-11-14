package com.healthcare.medical_details_service.repository;

import com.healthcare.medical_details_service.entity.MedicalDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MedicalDetailsRepository extends JpaRepository<MedicalDetails, Long> {
    Optional<MedicalDetails> findByPatientId(Long patientId);
    boolean existsByPatientId(Long patientId);
}