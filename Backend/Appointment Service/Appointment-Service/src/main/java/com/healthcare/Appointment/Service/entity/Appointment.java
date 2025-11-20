package com.healthcare.Appointment.Service.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "appointments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long patientId;
    private Long doctorId;
    private LocalDate date;
    private LocalTime time;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Column(length = 1000)
    private String notes;

    @Column(nullable = true)
    private String videoCallId;

    public enum Status {
        SCHEDULED, ONGOING, COMPLETED, CANCELLED
    }
}