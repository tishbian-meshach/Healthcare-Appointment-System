package com.healthcare.Appointment.Service.service;

import com.healthcare.Appointment.Service.client.DoctorServiceClient;
import com.healthcare.Appointment.Service.client.PatientServiceClient;
import com.healthcare.Appointment.Service.client.VideoCallServiceClient;
import com.healthcare.Appointment.Service.dto.AppointmentRequest;
import com.healthcare.Appointment.Service.entity.Appointment;
import com.healthcare.Appointment.Service.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientServiceClient patientServiceClient;
    private final DoctorServiceClient doctorServiceClient;
    private final VideoCallServiceClient videoCallServiceClient;

    public Appointment bookAppointment(AppointmentRequest request) {
        // Note: Patient and Doctor service validation is disabled since services are not running
        // Uncomment the following lines when Patient and Doctor services are available:
        /*
        if (!patientServiceClient.isPatientExists(request.getPatientId())) {
            throw new RuntimeException("Patient not found");
        }
        if (!doctorServiceClient.isDoctorExists(request.getDoctorId())) {
            throw new RuntimeException("Doctor not found");
        }
        */

        Appointment appointment = new Appointment();
        appointment.setPatientId(request.getPatientId());
        appointment.setDoctorId(request.getDoctorId());
        appointment.setDate(LocalDate.parse(request.getDate()));
        appointment.setTime(LocalTime.parse(request.getTime()));
        appointment.setStatus(Appointment.Status.SCHEDULED);
        appointment.setNotes(request.getNotes());

        // Save appointment first to get the ID
        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Create video call
        String videoCallId = videoCallServiceClient.createVideoCall(savedAppointment.getId(),
                                                                    request.getDoctorId(),
                                                                    request.getPatientId());

        // Update appointment with video call ID
        savedAppointment.setVideoCallId(videoCallId);
        return appointmentRepository.save(savedAppointment);
    }

    public List<Appointment> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    public Appointment updateAppointment(Long id, Appointment.Status status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        appointment.setStatus(status);

        // If appointment is ongoing, start video call
        if (status == Appointment.Status.ONGOING && appointment.getVideoCallId() != null) {
            videoCallServiceClient.startVideoCall(appointment.getVideoCallId());
        }
        // If appointment is completed, end video call
        else if (status == Appointment.Status.COMPLETED && appointment.getVideoCallId() != null) {
            videoCallServiceClient.endVideoCall(appointment.getVideoCallId());
        }

        return appointmentRepository.save(appointment);
    }
}