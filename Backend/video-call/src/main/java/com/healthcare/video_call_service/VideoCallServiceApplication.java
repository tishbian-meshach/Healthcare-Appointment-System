package com.healthcare.video_call_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class VideoCallServiceApplication {

	static {
		// Ensure SqliteInit is loaded early
		SqliteInit.init();
	}

	public static void main(String[] args) {
		SpringApplication.run(VideoCallServiceApplication.class, args);
	}

}