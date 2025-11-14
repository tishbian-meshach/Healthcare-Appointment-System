package com.healthcare.Appointment.Service.controller;

import com.healthcare.Appointment.Service.dto.AppointmentRequest;
import com.healthcare.Appointment.Service.entity.Appointment;
import com.healthcare.Appointment.Service.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        List<Appointment> appointments = appointmentService.getAllAppointments();
        return ResponseEntity.ok(appointments);
    }

    @PostMapping("/book")
    public ResponseEntity<Appointment> bookAppointment(@RequestBody AppointmentRequest request) {
        Appointment appointment = appointmentService.bookAppointment(request);
        return ResponseEntity.ok(appointment);
    }

    @GetMapping("/patient/{id}")
    public ResponseEntity<List<Appointment>> getAppointmentsByPatient(@PathVariable Long id) {
        List<Appointment> appointments = appointmentService.getAppointmentsByPatient(id);
        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/doctor/{id}")
    public ResponseEntity<List<Appointment>> getAppointmentsByDoctor(@PathVariable Long id) {
        List<Appointment> appointments = appointmentService.getAppointmentsByDoctor(id);
        return ResponseEntity.ok(appointments);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<Appointment> updateAppointment(@PathVariable Long id, @RequestParam Appointment.Status status) {
        Appointment appointment = appointmentService.updateAppointment(id, status);
        return ResponseEntity.ok(appointment);
    }
}