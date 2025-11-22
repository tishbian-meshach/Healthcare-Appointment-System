package com.healthcare.ai_assistance_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for general AI assistance
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssistanceRequest {
    private String query;
    private String userId;
    private String context;
}