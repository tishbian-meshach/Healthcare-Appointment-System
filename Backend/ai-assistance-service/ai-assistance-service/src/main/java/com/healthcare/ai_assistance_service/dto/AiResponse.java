package com.healthcare.ai_assistance_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for AI interactions
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiResponse {
    private String response;
    private String diagnosis;
    private String recommendations;
    private String suggestedDoctors;
    private String appointments;
    private boolean requiresAction;
    private String actionType;
}