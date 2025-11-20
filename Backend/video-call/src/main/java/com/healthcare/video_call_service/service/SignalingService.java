package com.healthcare.video_call_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class SignalingService {

    // Store active calls and their participants
    private final Map<String, CallRoom> activeCalls = new ConcurrentHashMap<>();

    public Map<String, Object> handleJoin(String videoCallId, Map<String, Object> message) {
        CallRoom room = activeCalls.computeIfAbsent(videoCallId, k -> new CallRoom());
        String userId = (String) message.get("userId");
        String userType = (String) message.get("userType");

        room.addParticipant(userId, userType);

        return Map.of(
            "type", "user-joined",
            "userId", userId,
            "userType", userType,
            "participants", room.getParticipants()
        );
    }

    public Map<String, Object> handleOffer(String videoCallId, Map<String, Object> offer) {
        return Map.of(
            "type", "offer",
            "offer", offer.get("offer")
        );
    }

    public Map<String, Object> handleAnswer(String videoCallId, Map<String, Object> answer) {
        return Map.of(
            "type", "answer",
            "answer", answer.get("answer")
        );
    }

    public Map<String, Object> handleIceCandidate(String videoCallId, Map<String, Object> candidate) {
        return Map.of(
            "type", "ice-candidate",
            "candidate", candidate.get("candidate")
        );
    }

    public Map<String, Object> handleLeave(String videoCallId, Map<String, Object> message) {
        CallRoom room = activeCalls.get(videoCallId);
        if (room != null) {
            String userId = (String) message.get("userId");
            room.removeParticipant(userId);

            if (room.getParticipants().isEmpty()) {
                activeCalls.remove(videoCallId);
            }
        }

        return Map.of(
            "type", "user-left",
            "userId", message.get("userId")
        );
    }

    // Inner class to manage call rooms
    private static class CallRoom {
        private final Map<String, String> participants = new ConcurrentHashMap<>();

        public void addParticipant(String userId, String userType) {
            participants.put(userId, userType);
        }

        public void removeParticipant(String userId) {
            participants.remove(userId);
        }

        public Map<String, String> getParticipants() {
            return new ConcurrentHashMap<>(participants);
        }
    }
}