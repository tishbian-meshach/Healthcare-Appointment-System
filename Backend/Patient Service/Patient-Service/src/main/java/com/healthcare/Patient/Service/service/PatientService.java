package com.healthcare.Patient.Service.service;

import com.healthcare.Patient.Service.dto.AuthResponse;
import com.healthcare.Patient.Service.dto.LoginRequest;
import com.healthcare.Patient.Service.entity.Patient;
import com.healthcare.Patient.Service.repository.PatientRepository;
import com.healthcare.Patient.Service.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Optional<Patient> getPatientById(Long id) {
        return patientRepository.findById(id);
    }

    public Patient savePatient(Patient patient) {
        patient.setPassword(passwordEncoder.encode(patient.getPassword()));
        return patientRepository.save(patient);
    }

    public Patient updatePatient(Long id, Patient patientDetails) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        patient.setName(patientDetails.getName());
        patient.setEmail(patientDetails.getEmail());
        patient.setAge(patientDetails.getAge());
        patient.setGender(patientDetails.getGender());
        patient.setContactNo(patientDetails.getContactNo());
        return patientRepository.save(patient);
    }

    public void deletePatient(Long id) {
        patientRepository.deleteById(id);
    }

    public AuthResponse register(Patient patient) {
        if (patientRepository.findByEmail(patient.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        Patient savedPatient = savePatient(patient);
        String token = jwtUtil.generateToken(savedPatient.getEmail(), savedPatient.getId(), savedPatient.getName());
        return new AuthResponse(token, savedPatient.getId(), savedPatient.getEmail(), savedPatient.getName());
    }

    public AuthResponse login(LoginRequest loginRequest) {
        Patient patient = patientRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), patient.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(patient.getEmail(), patient.getId(), patient.getName());
        return new AuthResponse(token, patient.getId(), patient.getEmail(), patient.getName());
    }
}