package com.healthcare.Appointment.Service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "DOCTORS-SERVICE")
public interface DoctorServiceClient {

    @GetMapping("/doctors/{id}")
    boolean isDoctorExists(@PathVariable("id") Long id);
}