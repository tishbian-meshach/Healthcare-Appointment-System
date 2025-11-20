package com.healthcare.Appointment.Service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class AppointmentServiceApplication {

	public static void main(String[] args) {
		// Disable SQLite native library cleanup to avoid Windows permission issues
		System.setProperty("org.sqlite.SQLiteJDBCLoader.cleanup", "false");
		SpringApplication.run(AppointmentServiceApplication.class, args);
	}

}
