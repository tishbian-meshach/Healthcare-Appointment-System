package com.healthcare.video_call_service.controller;

import com.healthcare.video_call_service.service.SignalingService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
@RequiredArgsConstructor
public class SignalingController {

    private final SignalingService signalingService;

    @MessageMapping("/call/{videoCallId}/join")
    @SendTo("/topic/call/{videoCallId}")
    public Map<String, Object> joinCall(@DestinationVariable String videoCallId,
                                       @Payload Map<String, Object> message) {
        return signalingService.handleJoin(videoCallId, message);
    }

    @MessageMapping("/call/{videoCallId}/offer")
    @SendTo("/topic/call/{videoCallId}")
    public Map<String, Object> handleOffer(@DestinationVariable String videoCallId,
                                          @Payload Map<String, Object> offer) {
        return signalingService.handleOffer(videoCallId, offer);
    }

    @MessageMapping("/call/{videoCallId}/answer")
    @SendTo("/topic/call/{videoCallId}")
    public Map<String, Object> handleAnswer(@DestinationVariable String videoCallId,
                                           @Payload Map<String, Object> answer) {
        return signalingService.handleAnswer(videoCallId, answer);
    }

    @MessageMapping("/call/{videoCallId}/ice-candidate")
    @SendTo("/topic/call/{videoCallId}")
    public Map<String, Object> handleIceCandidate(@DestinationVariable String videoCallId,
                                                 @Payload Map<String, Object> candidate) {
        return signalingService.handleIceCandidate(videoCallId, candidate);
    }

    @MessageMapping("/call/{videoCallId}/leave")
    @SendTo("/topic/call/{videoCallId}")
    public Map<String, Object> leaveCall(@DestinationVariable String videoCallId,
                                        @Payload Map<String, Object> message) {
        return signalingService.handleLeave(videoCallId, message);
    }
}