package com.healthcare.video_call_service.service;

import com.healthcare.video_call_service.entity.VideoCall;
import com.healthcare.video_call_service.repository.VideoCallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VideoCallService {

    private final VideoCallRepository videoCallRepository;

    public VideoCall createVideoCall(Long appointmentId, Long doctorId, Long patientId) {
        String videoCallId = UUID.randomUUID().toString();
        VideoCall videoCall = new VideoCall();
        videoCall.setVideoCallId(videoCallId);
        videoCall.setAppointmentId(appointmentId);
        videoCall.setDoctorId(doctorId);
        videoCall.setPatientId(patientId);
        videoCall.setStatus("scheduled");
        return videoCallRepository.save(videoCall);
    }

    public Optional<VideoCall> getVideoCallById(String videoCallId) {
        return videoCallRepository.findByVideoCallId(videoCallId);
    }

    public Optional<VideoCall> getVideoCallByAppointmentId(Long appointmentId) {
        return videoCallRepository.findByAppointmentId(appointmentId);
    }

    public VideoCall updateVideoCallStatus(String videoCallId, String status) {
        Optional<VideoCall> videoCallOpt = videoCallRepository.findByVideoCallId(videoCallId);
        if (videoCallOpt.isPresent()) {
            VideoCall videoCall = videoCallOpt.get();
            videoCall.setStatus(status);
            return videoCallRepository.save(videoCall);
        }
        throw new RuntimeException("Video call not found");
    }

    public VideoCall startVideoCall(String videoCallId) {
        return updateVideoCallStatus(videoCallId, "ongoing");
    }

    public VideoCall endVideoCall(String videoCallId) {
        return updateVideoCallStatus(videoCallId, "completed");
    }
}