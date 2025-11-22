package com.healthcare.e_prescription_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class EPrescriptionServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(EPrescriptionServiceApplication.class, args);
	}

}