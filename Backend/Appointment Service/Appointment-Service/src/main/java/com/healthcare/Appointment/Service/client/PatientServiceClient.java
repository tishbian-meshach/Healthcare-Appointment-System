package com.healthcare.Appointment.Service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "PATIENTS-SERVICE")
public interface PatientServiceClient {

    @GetMapping("/patients/{id}")
    boolean isPatientExists(@PathVariable("id") Long id);
}