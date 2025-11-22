package com.healthcare.ai_assistance_service.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthcare.ai_assistance_service.config.GeminiConfig;
import com.healthcare.ai_assistance_service.dto.AiResponse;
import com.healthcare.ai_assistance_service.dto.AssistanceRequest;
import com.healthcare.ai_assistance_service.dto.DoctorConsultationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * AI Assistance Service using Google Gemini for healthcare consultations and assistance
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AiAssistanceService {

    private final WebClient geminiWebClient;
    private final GeminiConfig geminiConfig;
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${api-gateway.base-url:http://localhost:8080/api}")
    private String apiGatewayBaseUrl;

    /**
     * Provides AI-powered doctor consultation
     */
    public AiResponse consultDoctor(DoctorConsultationRequest request) {
        try {
            String prompt = buildDoctorConsultationPrompt(request);
            String aiResponse = callGeminiAPI(prompt);
            return parseDoctorConsultationResponse(aiResponse);

        } catch (Exception e) {
            log.error("Error in doctor consultation", e);
            AiResponse errorResponse = new AiResponse();
            errorResponse.setResponse("I apologize, but I'm experiencing technical difficulties. Please consult a real healthcare professional for medical advice.");
            return errorResponse;
        }
    }

    /**
     * Provides general AI assistance with tool calling capabilities
     */
    public AiResponse provideAssistance(AssistanceRequest request) {
        try {
            String prompt = buildAssistancePrompt(request);
            String aiResponse = callGeminiAPI(prompt);
            return parseAssistanceResponse(aiResponse, request);

        } catch (Exception e) {
            log.error("Error in AI assistance", e);
            AiResponse errorResponse = new AiResponse();
            errorResponse.setResponse("I apologize, but I'm experiencing technical difficulties. Please try again later.");
            return errorResponse;
        }
    }

    /**
     * Tool calling methods for API interactions
     */
    public String getDoctorsBySpecialization(String specialization) {
        try {
            return webClientBuilder.build()
                .get()
                .uri(apiGatewayBaseUrl + "/doctors/availability/" + specialization)
                .retrieve()
                .bodyToMono(String.class)
                .block();
        } catch (Exception e) {
            log.error("Error fetching doctors by specialization", e);
            return "Unable to fetch doctor information at this time.";
        }
    }

    public String getAppointmentsByPatient(Long patientId) {
        try {
            return webClientBuilder.build()
                .get()
                .uri(apiGatewayBaseUrl + "/appointments/patient/" + patientId)
                .retrieve()
                .bodyToMono(String.class)
                .block();
        } catch (Exception e) {
            log.error("Error fetching appointments by patient", e);
            return "Unable to fetch appointment information at this time.";
        }
    }

    public String getAppointmentsByDoctor(Long doctorId) {
        try {
            return webClientBuilder.build()
                .get()
                .uri(apiGatewayBaseUrl + "/appointments/doctor/" + doctorId)
                .retrieve()
                .bodyToMono(String.class)
                .block();
        } catch (Exception e) {
            log.error("Error fetching appointments by doctor", e);
            return "Unable to fetch appointment information at this time.";
        }
    }

    public String bookAppointment(Long patientId, Long doctorId, String date, String time) {
        try {
            String requestBody = String.format("{\"patientId\":%d,\"doctorId\":%d,\"appointmentDate\":\"%s\",\"appointmentTime\":\"%s\"}",
                patientId, doctorId, date, time);

            return webClientBuilder.build()
                .post()
                .uri(apiGatewayBaseUrl + "/appointments/book")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();
        } catch (Exception e) {
            log.error("Error booking appointment", e);
            return "Unable to book appointment at this time.";
        }
    }

    private String buildDoctorConsultationPrompt(DoctorConsultationRequest request) {
        return String.format(
            "You are an AI healthcare assistant acting as a doctor. Based on the following patient information, provide a professional medical consultation:\n\n" +
            "Patient Symptoms: %s\n" +
            "Medical History: %s\n" +
            "Age: %d\n" +
            "Gender: %s\n" +
            "Additional Information: %s\n\n" +
            "IMPORTANT: This is NOT real medical advice. Always recommend consulting a real healthcare professional. " +
            "Provide general information about possible conditions and suggest seeing a doctor. " +
            "Do not prescribe medications or give specific treatment plans.\n\n" +
            "Structure your response as:\n" +
            "1. Possible conditions based on symptoms\n" +
            "2. General recommendations\n" +
            "3. When to seek immediate medical attention\n" +
            "4. Recommended next steps",
            request.getSymptoms(),
            request.getMedicalHistory() != null ? request.getMedicalHistory() : "Not provided",
            request.getAge() != null ? request.getAge() : 0,
            request.getGender() != null ? request.getGender() : "Not specified",
            request.getAdditionalInfo() != null ? request.getAdditionalInfo() : "None"
        );
    }

    private String buildAssistancePrompt(AssistanceRequest request) {
        return String.format(
            "You are an AI healthcare assistant. Help the user with their healthcare-related query: '%s'\n\n" +
            "Available tools you can use:\n" +
            "- getDoctorsBySpecialization(specialization): Find doctors by medical specialty\n" +
            "- getAppointmentsByPatient(patientId): Get patient's appointments\n" +
            "- getAppointmentsByDoctor(doctorId): Get doctor's appointments\n" +
            "- bookAppointment(patientId, doctorId, date, time): Book an appointment\n\n" +
            "If the user needs to find doctors, list appointments, or book appointments, use the appropriate tools. " +
            "Otherwise, provide helpful healthcare information.\n\n" +
            "User ID: %s\n" +
            "Context: %s",
            request.getQuery(),
            request.getUserId() != null ? request.getUserId() : "Unknown",
            request.getContext() != null ? request.getContext() : "General inquiry"
        );
    }

    /**
     * Calls Google Gemini API
     */
    private String callGeminiAPI(String prompt) {
        try {
            String requestBody = String.format(
                "{\"contents\":[{\"parts\":[{\"text\":\"%s\"}]}]}",
                prompt.replace("\"", "\\\"").replace("\n", "\\n")
            );

            String response = geminiWebClient
                .post()
                .uri("/v1beta/models/{model}:generateContent?key={key}",
                     geminiConfig.getModelName(), geminiConfig.getApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

            // Parse the response to extract the text
            JsonNode jsonNode = objectMapper.readTree(response);
            return jsonNode.path("candidates")
                          .get(0)
                          .path("content")
                          .path("parts")
                          .get(0)
                          .path("text")
                          .asText();

        } catch (Exception e) {
            log.error("Error calling Gemini API", e);
            return "I apologize, but I'm experiencing technical difficulties with the AI service. Please try again later.";
        }
    }


    private AiResponse parseDoctorConsultationResponse(String aiResponse) {
        AiResponse response = new AiResponse();
        response.setResponse(aiResponse);
        response.setDiagnosis("Please consult a healthcare professional for proper diagnosis");
        response.setRecommendations("Schedule an appointment with a qualified medical professional");
        response.setRequiresAction(true);
        response.setActionType("CONSULT_DOCTOR");
        return response;
    }

    private AiResponse parseAssistanceResponse(String aiResponse, AssistanceRequest request) {
        AiResponse response = new AiResponse();
        response.setResponse(aiResponse);

        // Check if the response contains tool calls or specific actions
        if (aiResponse.toLowerCase().contains("doctor") && aiResponse.toLowerCase().contains("specialization")) {
            response.setSuggestedDoctors("Doctors available based on your needs");
            response.setRequiresAction(true);
            response.setActionType("LIST_DOCTORS");
        }

        if (aiResponse.toLowerCase().contains("appointment")) {
            response.setAppointments("Appointment information available");
            response.setRequiresAction(true);
            response.setActionType("CHECK_APPOINTMENTS");
        }

        return response;
    }
}