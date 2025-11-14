package com.healthcare.Doctor.Service.service;

import com.healthcare.Doctor.Service.dto.AuthResponse;
import com.healthcare.Doctor.Service.dto.LoginRequest;
import com.healthcare.Doctor.Service.entity.Doctor;
import com.healthcare.Doctor.Service.repository.DoctorRepository;
import com.healthcare.Doctor.Service.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public List<Doctor> getDoctors() {
        return doctorRepository.findAll();
    }

    public Optional<Doctor> getDoctorById(Long id) {
        return doctorRepository.findById(id);
    }

    public Doctor saveDoctor(Doctor doctor) {
        doctor.setPassword(passwordEncoder.encode(doctor.getPassword()));
        return doctorRepository.save(doctor);
    }

    public Doctor updateDoctor(Long id, Doctor doctorDetails) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        doctor.setName(doctorDetails.getName());
        doctor.setEmail(doctorDetails.getEmail());
        doctor.setSpecialization(doctorDetails.getSpecialization());
        doctor.setAvailability(doctorDetails.getAvailability());
        doctor.setExperience(doctorDetails.getExperience());
        if (doctorDetails.getHospitalName() != null) {
            doctor.setHospitalName(doctorDetails.getHospitalName());
        }
        if (doctorDetails.getMaxSlotsPerDay() != null) {
            doctor.setMaxSlotsPerDay(doctorDetails.getMaxSlotsPerDay());
        }
        if (doctorDetails.getConsultationFee() != null) {
            doctor.setConsultationFee(doctorDetails.getConsultationFee());
        }
        return doctorRepository.save(doctor);
    }

    public void deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
    }

    public AuthResponse register(Doctor doctor) {
        if (doctorRepository.findByEmail(doctor.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        Doctor savedDoctor = saveDoctor(doctor);
        String token = jwtUtil.generateToken(savedDoctor.getEmail(), savedDoctor.getId(), savedDoctor.getName());
        return new AuthResponse(token, savedDoctor.getId(), savedDoctor.getEmail(), savedDoctor.getName());
    }

    public AuthResponse login(LoginRequest loginRequest) {
        Doctor doctor = doctorRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), doctor.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(doctor.getEmail(), doctor.getId(), doctor.getName());
        return new AuthResponse(token, doctor.getId(), doctor.getEmail(), doctor.getName());
    }

    public List<Doctor> getAvailability(String specialization) {
        return doctorRepository.findBySpecialization(specialization);
    }

    public Doctor updateAvailability(Long id, String availability) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
        doctor.setAvailability(availability);
        return doctorRepository.save(doctor);
    }

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }
}