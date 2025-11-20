package com.healthcare.video_call_service.repository;

import com.healthcare.video_call_service.entity.VideoCall;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VideoCallRepository extends JpaRepository<VideoCall, Long> {

    Optional<VideoCall> findByVideoCallId(String videoCallId);

    Optional<VideoCall> findByAppointmentId(Long appointmentId);
}