package com.healthcare.e_prescription_service.repository;

import com.healthcare.e_prescription_service.entity.EPrescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EPrescriptionRepository extends JpaRepository<EPrescription, Long> {

    List<EPrescription> findByAppointmentId(Long appointmentId);

    List<EPrescription> findByDoctorId(Long doctorId);

    List<EPrescription> findByPatientId(Long patientId);

    List<EPrescription> findByDoctorIdAndPatientId(Long doctorId, Long patientId);

    @Query("SELECT e FROM EPrescription e WHERE e.appointmentId IN :appointmentIds")
    List<EPrescription> findByAppointmentIds(@Param("appointmentIds") List<Long> appointmentIds);

    List<EPrescription> findByStatus(EPrescription.PrescriptionStatus status);
}