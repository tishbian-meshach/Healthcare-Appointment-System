package com.healthcare.Appointment.Service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentRequest {

    private Long patientId;
    private Long doctorId;
    private String date;
    private String time;
    private String notes;
}