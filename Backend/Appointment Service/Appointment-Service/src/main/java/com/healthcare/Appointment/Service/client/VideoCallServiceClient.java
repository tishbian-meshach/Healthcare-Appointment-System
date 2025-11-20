package com.healthcare.Appointment.Service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "VIDEO-CALL-SERVICE")
public interface VideoCallServiceClient {

    @PostMapping("/video-calls/create")
    String createVideoCall(@RequestParam Long appointmentId,
                           @RequestParam Long doctorId,
                           @RequestParam Long patientId);

    @PutMapping("/video-calls/{videoCallId}/start")
    void startVideoCall(@PathVariable String videoCallId);

    @PutMapping("/video-calls/{videoCallId}/end")
    void endVideoCall(@PathVariable String videoCallId);
}