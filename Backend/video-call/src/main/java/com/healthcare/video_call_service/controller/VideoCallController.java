package com.healthcare.video_call_service.controller;

import com.healthcare.video_call_service.entity.VideoCall;
import com.healthcare.video_call_service.service.VideoCallService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/video-calls")
@RequiredArgsConstructor
public class VideoCallController {

    private final VideoCallService videoCallService;

    @PostMapping("/create")
    public ResponseEntity<String> createVideoCall(@RequestParam Long appointmentId,
                                                  @RequestParam Long doctorId,
                                                  @RequestParam Long patientId) {
        VideoCall videoCall = videoCallService.createVideoCall(appointmentId, doctorId, patientId);
        return ResponseEntity.ok(videoCall.getVideoCallId());
    }

    @GetMapping("/{videoCallId}")
    public ResponseEntity<VideoCall> getVideoCall(@PathVariable String videoCallId) {
        Optional<VideoCall> videoCall = videoCallService.getVideoCallById(videoCallId);
        return videoCall.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<VideoCall> getVideoCallByAppointment(@PathVariable Long appointmentId) {
        Optional<VideoCall> videoCall = videoCallService.getVideoCallByAppointmentId(appointmentId);
        return videoCall.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{videoCallId}/status")
    public ResponseEntity<VideoCall> updateStatus(@PathVariable String videoCallId, @RequestParam String status) {
        VideoCall videoCall = videoCallService.updateVideoCallStatus(videoCallId, status);
        return ResponseEntity.ok(videoCall);
    }

    @PutMapping("/{videoCallId}/start")
    public ResponseEntity<VideoCall> startVideoCall(@PathVariable String videoCallId) {
        VideoCall videoCall = videoCallService.startVideoCall(videoCallId);
        return ResponseEntity.ok(videoCall);
    }

    @PutMapping("/{videoCallId}/end")
    public ResponseEntity<VideoCall> endVideoCall(@PathVariable String videoCallId) {
        VideoCall videoCall = videoCallService.endVideoCall(videoCallId);
        return ResponseEntity.ok(videoCall);
    }
}