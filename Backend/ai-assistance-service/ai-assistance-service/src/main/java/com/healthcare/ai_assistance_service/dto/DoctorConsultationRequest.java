package com.healthcare.ai_assistance_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for doctor consultation
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DoctorConsultationRequest {
    private String symptoms;
    private String medicalHistory;
    private Integer age;
    private String gender;
    private String additionalInfo;
}