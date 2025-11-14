package com.healthcare.medical_details_service.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "medical_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MedicalDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long patientId;

    private String bloodGroup;
    private String allergies;
    private String medicalHistory;
    private Double height; // in cm
    private Double weight; // in kg
    private String emergencyContact;
    private String emergencyPhone;
    private String chronicConditions;
    private String currentMedications;
    private String insuranceProvider;
    private String insuranceNumber;
}