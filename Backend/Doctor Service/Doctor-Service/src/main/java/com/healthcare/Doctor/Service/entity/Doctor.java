package com.healthcare.Doctor.Service.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "doctors")
public class Doctor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String specialization;
    private String email;
    private String password;
    private String availability;
    private int experience;
    private String hospitalName;
    private Integer maxSlotsPerDay;
    private Double consultationFee;
}