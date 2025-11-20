package com.healthcare.Patient.Service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PatientServiceApplication {

	public static void main(String[] args) {
		// Disable SQLite native library cleanup to avoid Windows permission issues
		System.setProperty("org.sqlite.SQLiteJDBCLoader.cleanup", "false");
		SpringApplication.run(PatientServiceApplication.class, args);
	}

}
