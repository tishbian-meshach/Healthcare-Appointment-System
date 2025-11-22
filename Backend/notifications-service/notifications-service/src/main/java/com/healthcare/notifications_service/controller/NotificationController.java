package com.healthcare.notifications_service.controller;

import com.healthcare.notifications_service.entity.Notification;
import com.healthcare.notifications_service.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "User notification management API")
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    @Operation(summary = "Create a new notification")
    public ResponseEntity<Notification> createNotification(@RequestBody Notification notification) {
        Notification created = notificationService.createNotification(notification);
        return ResponseEntity.ok(created);
    }

    // Patient-specific endpoints
    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get all notifications for a patient")
    public ResponseEntity<List<Notification>> getNotificationsByPatientId(@PathVariable Long patientId) {
        List<Notification> notifications = notificationService.getNotificationsByPatientId(patientId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/patient/{patientId}/unread")
    @Operation(summary = "Get unread notifications for a patient")
    public ResponseEntity<List<Notification>> getUnreadNotificationsByPatientId(@PathVariable Long patientId) {
        List<Notification> notifications = notificationService.getUnreadNotificationsByPatientId(patientId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/patient/{patientId}/count")
    @Operation(summary = "Get unread notification count for a patient")
    public ResponseEntity<Long> getUnreadCountByPatientId(@PathVariable Long patientId) {
        Long count = notificationService.getUnreadCountByPatientId(patientId);
        return ResponseEntity.ok(count);
    }

    @PutMapping("/patient/{patientId}/read-all")
    @Operation(summary = "Mark all notifications as read for a patient")
    public ResponseEntity<Void> markAllAsReadByPatientId(@PathVariable Long patientId) {
        notificationService.markAllAsReadByPatientId(patientId);
        return ResponseEntity.ok().build();
    }

    // Doctor-specific endpoints
    @GetMapping("/doctor/{doctorId}")
    @Operation(summary = "Get all notifications for a doctor")
    public ResponseEntity<List<Notification>> getNotificationsByDoctorId(@PathVariable Long doctorId) {
        List<Notification> notifications = notificationService.getNotificationsByDoctorId(doctorId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/doctor/{doctorId}/unread")
    @Operation(summary = "Get unread notifications for a doctor")
    public ResponseEntity<List<Notification>> getUnreadNotificationsByDoctorId(@PathVariable Long doctorId) {
        List<Notification> notifications = notificationService.getUnreadNotificationsByDoctorId(doctorId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/doctor/{doctorId}/count")
    @Operation(summary = "Get unread notification count for a doctor")
    public ResponseEntity<Long> getUnreadCountByDoctorId(@PathVariable Long doctorId) {
        Long count = notificationService.getUnreadCountByDoctorId(doctorId);
        return ResponseEntity.ok(count);
    }

    @PutMapping("/doctor/{doctorId}/read-all")
    @Operation(summary = "Mark all notifications as read for a doctor")
    public ResponseEntity<Void> markAllAsReadByDoctorId(@PathVariable Long doctorId) {
        notificationService.markAllAsReadByDoctorId(doctorId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id) {
        Notification notification = notificationService.markAsRead(id);
        return ResponseEntity.ok(notification);
    }

    @PutMapping("/{id}/sent")
    @Operation(summary = "Mark a notification as sent")
    public ResponseEntity<Notification> markAsSent(@PathVariable Long id) {
        Notification notification = notificationService.markAsSent(id);
        return ResponseEntity.ok(notification);
    }

    @PutMapping("/user/{userId}/read-all")
    @Operation(summary = "Mark all notifications as read for a user")
    public ResponseEntity<Void> markAllAsRead(@PathVariable Long userId) {
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a notification")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.noContent().build();
    }

    // Get notifications by user type
    @GetMapping("/type/{userType}")
    @Operation(summary = "Get all notifications for a user type (PATIENT/DOCTOR)")
    public ResponseEntity<List<Notification>> getNotificationsByUserType(@PathVariable String userType) {
        List<Notification> notifications = notificationService.getNotificationsByUserType(userType);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/user/{userId}/type/{userType}")
    @Operation(summary = "Get notifications for a specific user by type")
    public ResponseEntity<List<Notification>> getNotificationsByUserIdAndType(
            @PathVariable Long userId,
            @PathVariable String userType) {
        // This endpoint is deprecated - use patient/{patientId} or doctor/{doctorId} instead
        List<Notification> notifications = new ArrayList<>();
        return ResponseEntity.ok(notifications);
    }

    // Convenience endpoints for creating specific types of notifications
    @PostMapping("/appointment")
    @Operation(summary = "Create an appointment notification")
    public ResponseEntity<Notification> createAppointmentNotification(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam String userType,
            @RequestParam String title,
            @RequestParam String message) {
        Notification notification = notificationService.createAppointmentNotification(patientId, doctorId, userType, title, message);
        return ResponseEntity.ok(notification);
    }

    @PostMapping("/reminder")
    @Operation(summary = "Create a reminder notification")
    public ResponseEntity<Notification> createReminderNotification(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam String userType,
            @RequestParam String title,
            @RequestParam String message) {
        Notification notification = notificationService.createReminderNotification(patientId, doctorId, userType, title, message);
        return ResponseEntity.ok(notification);
    }

    @PostMapping("/general")
    @Operation(summary = "Create a general notification")
    public ResponseEntity<Notification> createGeneralNotification(
            @RequestParam Long patientId,
            @RequestParam Long doctorId,
            @RequestParam String userType,
            @RequestParam String title,
            @RequestParam String message) {
        Notification notification = notificationService.createGeneralNotification(patientId, doctorId, userType, title, message);
        return ResponseEntity.ok(notification);
    }

    // Email notification endpoints
    @PostMapping("/email/patient/appointment-confirmation")
    @Operation(summary = "Send appointment confirmation email to patient")
    public ResponseEntity<String> sendPatientAppointmentConfirmation(
            @RequestParam String patientEmail,
            @RequestParam String patientName,
            @RequestParam String doctorName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendPatientAppointmentConfirmationEmail(patientEmail, patientName, doctorName, date, time);
        return ResponseEntity.ok("Appointment confirmation email sent to patient");
    }

    @PostMapping("/email/patient/appointment-reminder")
    @Operation(summary = "Send appointment reminder email to patient")
    public ResponseEntity<String> sendPatientAppointmentReminder(
            @RequestParam String patientEmail,
            @RequestParam String patientName,
            @RequestParam String doctorName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendPatientAppointmentReminderEmail(patientEmail, patientName, doctorName, date, time);
        return ResponseEntity.ok("Appointment reminder email sent to patient");
    }

    @PostMapping("/email/patient/appointment-cancellation")
    @Operation(summary = "Send appointment cancellation email to patient")
    public ResponseEntity<String> sendPatientAppointmentCancellation(
            @RequestParam String patientEmail,
            @RequestParam String patientName,
            @RequestParam String doctorName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendPatientAppointmentCancellationEmail(patientEmail, patientName, doctorName, date, time);
        return ResponseEntity.ok("Appointment cancellation email sent to patient");
    }

    @PostMapping("/email/patient/appointment-completion")
    @Operation(summary = "Send appointment completion email to patient")
    public ResponseEntity<String> sendPatientAppointmentCompletion(
            @RequestParam String patientEmail,
            @RequestParam String patientName,
            @RequestParam String doctorName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendPatientAppointmentCompletionEmail(patientEmail, patientName, doctorName, date, time);
        return ResponseEntity.ok("Appointment completion email sent to patient");
    }

    @PostMapping("/email/doctor/appointment-confirmation")
    @Operation(summary = "Send appointment confirmation email to doctor")
    public ResponseEntity<String> sendDoctorAppointmentConfirmation(
            @RequestParam String doctorEmail,
            @RequestParam String doctorName,
            @RequestParam String patientName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendDoctorAppointmentConfirmationEmail(doctorEmail, doctorName, patientName, date, time);
        return ResponseEntity.ok("Appointment confirmation email sent to doctor");
    }

    @PostMapping("/email/doctor/appointment-reminder")
    @Operation(summary = "Send appointment reminder email to doctor")
    public ResponseEntity<String> sendDoctorAppointmentReminder(
            @RequestParam String doctorEmail,
            @RequestParam String doctorName,
            @RequestParam String patientName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendDoctorAppointmentReminderEmail(doctorEmail, doctorName, patientName, date, time);
        return ResponseEntity.ok("Appointment reminder email sent to doctor");
    }

    @PostMapping("/email/doctor/appointment-cancellation")
    @Operation(summary = "Send appointment cancellation email to doctor")
    public ResponseEntity<String> sendDoctorAppointmentCancellation(
            @RequestParam String doctorEmail,
            @RequestParam String doctorName,
            @RequestParam String patientName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendDoctorAppointmentCancellationEmail(doctorEmail, doctorName, patientName, date, time);
        return ResponseEntity.ok("Appointment cancellation email sent to doctor");
    }

    @PostMapping("/email/doctor/appointment-completion")
    @Operation(summary = "Send appointment completion email to doctor")
    public ResponseEntity<String> sendDoctorAppointmentCompletion(
            @RequestParam String doctorEmail,
            @RequestParam String doctorName,
            @RequestParam String patientName,
            @RequestParam String date,
            @RequestParam String time) {
        notificationService.sendDoctorAppointmentCompletionEmail(doctorEmail, doctorName, patientName, date, time);
        return ResponseEntity.ok("Appointment completion email sent to doctor");
    }

    // General email notification endpoint
    @PostMapping("/email/general")
    @Operation(summary = "Send a general email notification", description = "Send a custom email notification to any recipient with custom subject and message")
    public ResponseEntity<String> sendGeneralEmailNotification(
            @RequestParam String recipientEmail,
            @RequestParam String subject,
            @RequestParam String message) {
        notificationService.sendGeneralEmailNotification(recipientEmail, subject, message);
        return ResponseEntity.ok("General email notification sent successfully");
    }
}