package com.healthcare.payment_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PaymentServiceApplication {

	public static void main(String[] args) {
		// Disable SQLite native library cleanup to avoid Windows permission issues
		System.setProperty("org.sqlite.SQLiteJDBCLoader.cleanup", "false");
		SpringApplication.run(PaymentServiceApplication.class, args);
	}

}
