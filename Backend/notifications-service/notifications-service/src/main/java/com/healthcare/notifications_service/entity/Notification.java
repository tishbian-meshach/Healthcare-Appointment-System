package com.healthcare.notifications_service.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long patientId;

    private Long doctorId;

    private String userType; // PATIENT, DOCTOR

    @Column(nullable = false)
    private String type; // APPOINTMENT, REMINDER, GENERAL

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String message;

    @Column(nullable = false)
    private String status; // SENT, READ, UNREAD

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime sentAt;
    private LocalDateTime readAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = "UNREAD";
        }
    }
}