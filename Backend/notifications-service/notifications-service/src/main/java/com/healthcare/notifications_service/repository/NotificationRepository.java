package com.healthcare.notifications_service.repository;

import com.healthcare.notifications_service.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Patient-specific queries
    List<Notification> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<Notification> findByPatientIdAndStatus(Long patientId, String status);
    List<Notification> findByPatientIdAndUserType(Long patientId, String userType);

    // Doctor-specific queries
    List<Notification> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
    List<Notification> findByDoctorIdAndStatus(Long doctorId, String status);
    List<Notification> findByDoctorIdAndUserType(Long doctorId, String userType);

    // General queries
    List<Notification> findByUserType(String userType);
    List<Notification> findByType(String type);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.patientId = :patientId AND n.status = 'UNREAD'")
    Long countUnreadByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.doctorId = :doctorId AND n.status = 'UNREAD'")
    Long countUnreadByDoctorId(@Param("doctorId") Long doctorId);

    @Query("SELECT n FROM Notification n WHERE n.patientId = :patientId ORDER BY n.createdAt DESC")
    List<Notification> findRecentByPatientId(@Param("patientId") Long patientId);

    @Query("SELECT n FROM Notification n WHERE n.doctorId = :doctorId ORDER BY n.createdAt DESC")
    List<Notification> findRecentByDoctorId(@Param("doctorId") Long doctorId);

    @Query("SELECT n FROM Notification n WHERE n.userType = :userType ORDER BY n.createdAt DESC")
    List<Notification> findByUserTypeOrderByCreatedAtDesc(@Param("userType") String userType);
}