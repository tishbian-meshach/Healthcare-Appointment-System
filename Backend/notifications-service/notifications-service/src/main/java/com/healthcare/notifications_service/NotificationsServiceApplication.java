package com.healthcare.notifications_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class NotificationsServiceApplication {

	public static void main(String[] args) {
		// Disable SQLite native library cleanup to avoid Windows permission issues
		System.setProperty("org.sqlite.SQLiteJDBCLoader.cleanup", "false");
		SpringApplication.run(NotificationsServiceApplication.class, args);
	}

}
