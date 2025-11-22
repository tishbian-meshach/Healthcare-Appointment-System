package com.healthcare.ai_assistance_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * AI Assistance Service Application
 * Provides AI-powered healthcare assistance with Gemini integration
 */
@SpringBootApplication
@EnableDiscoveryClient
public class AiAssistanceServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiAssistanceServiceApplication.class, args);
    }

}