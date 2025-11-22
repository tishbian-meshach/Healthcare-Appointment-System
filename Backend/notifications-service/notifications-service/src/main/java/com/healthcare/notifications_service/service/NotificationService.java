package com.healthcare.notifications_service.service;

import com.healthcare.notifications_service.entity.Notification;
import com.healthcare.notifications_service.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final JavaMailSender mailSender;

    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    // Legacy methods - deprecated, use patient/doctor specific methods instead
    public List<Notification> getNotificationsByUserId(Long userId) {
        // This method is deprecated - use patient or doctor specific methods
        return List.of();
    }

    public List<Notification> getUnreadNotificationsByUserId(Long userId) {
        // This method is deprecated - use patient or doctor specific methods
        return List.of();
    }

    public List<Notification> getNotificationsByType(String type) {
        return notificationRepository.findByType(type);
    }

    public Long getUnreadCountByUserId(Long userId) {
        // This method is deprecated - use patient or doctor specific methods
        return 0L;
    }

    public Notification markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setStatus("READ");
        notification.setReadAt(LocalDateTime.now());

        return notificationRepository.save(notification);
    }

    public Notification markAsSent(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        notification.setStatus("SENT");
        notification.setSentAt(LocalDateTime.now());

        return notificationRepository.save(notification);
    }

    public void markAllAsRead(Long userId) {
        List<Notification> unreadNotifications = getUnreadNotificationsByUserId(userId);
        for (Notification notification : unreadNotifications) {
            notification.setStatus("READ");
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }

    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new RuntimeException("Notification not found");
        }
        notificationRepository.deleteById(id);
    }

    // Business methods for creating specific types of notifications
    public Notification createAppointmentNotification(Long patientId, Long doctorId, String userType, String title, String message) {
        Notification notification = new Notification();
        notification.setPatientId(patientId);
        notification.setDoctorId(doctorId);
        notification.setUserType(userType);
        notification.setType("APPOINTMENT");
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setStatus("UNREAD");

        return createNotification(notification);
    }

    public Notification createReminderNotification(Long patientId, Long doctorId, String userType, String title, String message) {
        Notification notification = new Notification();
        notification.setPatientId(patientId);
        notification.setDoctorId(doctorId);
        notification.setUserType(userType);
        notification.setType("REMINDER");
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setStatus("UNREAD");

        return createNotification(notification);
    }

    public Notification createGeneralNotification(Long patientId, Long doctorId, String userType, String title, String message) {
        Notification notification = new Notification();
        notification.setPatientId(patientId);
        notification.setDoctorId(doctorId);
        notification.setUserType(userType);
        notification.setType("GENERAL");
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setStatus("UNREAD");

        return createNotification(notification);
    }

    // Get notifications by user type
    public List<Notification> getNotificationsByUserType(String userType) {
        return notificationRepository.findByUserTypeOrderByCreatedAtDesc(userType);
    }

    // Patient-specific methods
    public List<Notification> getNotificationsByPatientId(Long patientId) {
        return notificationRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    public List<Notification> getUnreadNotificationsByPatientId(Long patientId) {
        return notificationRepository.findByPatientIdAndStatus(patientId, "UNREAD");
    }

    public Long getUnreadCountByPatientId(Long patientId) {
        return notificationRepository.countUnreadByPatientId(patientId);
    }

    public void markAllAsReadByPatientId(Long patientId) {
        List<Notification> unreadNotifications = getUnreadNotificationsByPatientId(patientId);
        for (Notification notification : unreadNotifications) {
            notification.setStatus("READ");
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }

    // Doctor-specific methods
    public List<Notification> getNotificationsByDoctorId(Long doctorId) {
        return notificationRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
    }

    public List<Notification> getUnreadNotificationsByDoctorId(Long doctorId) {
        return notificationRepository.findByDoctorIdAndStatus(doctorId, "UNREAD");
    }

    public Long getUnreadCountByDoctorId(Long doctorId) {
        return notificationRepository.countUnreadByDoctorId(doctorId);
    }

    public void markAllAsReadByDoctorId(Long doctorId) {
        List<Notification> unreadNotifications = getUnreadNotificationsByDoctorId(doctorId);
        for (Notification notification : unreadNotifications) {
            notification.setStatus("READ");
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }

    // Email notification methods with user type support
    public void sendEmailNotification(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            message.setFrom("www.stishbian262@gmail.com");

            mailSender.send(message);
            System.out.println("Email sent successfully to: " + to);
        } catch (Exception e) {
            // Log the error but don't fail the operation
            System.err.println("Failed to send email notification to " + to + ": " + e.getMessage());
        }
    }

    // Patient email notifications
    public void sendPatientAppointmentConfirmationEmail(String patientEmail, String patientName, String doctorName, String date, String time) {
        String subject = "Appointment Confirmation - Healthcare System";
        String body = String.format(
            "Dear %s,\n\n" +
            "Your appointment has been successfully booked!\n\n" +
            "Appointment Details:\n" +
            "Doctor: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Please arrive 15 minutes before your scheduled time.\n" +
            "Bring any relevant medical records or test results.\n\n" +
            "If you need to reschedule or cancel, please contact us at least 24 hours in advance.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            patientName, doctorName, date, time
        );

        sendEmailNotification(patientEmail, subject, body);
    }

    public void sendPatientAppointmentReminderEmail(String patientEmail, String patientName, String doctorName, String date, String time) {
        String subject = "Appointment Reminder - Healthcare System";
        String body = String.format(
            "Dear %s,\n\n" +
            "This is a friendly reminder for your upcoming appointment.\n\n" +
            "Appointment Details:\n" +
            "Doctor: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Please arrive 15 minutes before your scheduled time.\n" +
            "Don't forget to bring your ID and any recent medical reports.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            patientName, doctorName, date, time
        );

        sendEmailNotification(patientEmail, subject, body);
    }

    public void sendPatientAppointmentCancellationEmail(String patientEmail, String patientName, String doctorName, String date, String time) {
        String subject = "Appointment Cancellation Notice - Healthcare System";
        String body = String.format(
            "Dear %s,\n\n" +
            "We regret to inform you that your appointment has been cancelled.\n\n" +
            "Cancelled Appointment Details:\n" +
            "Doctor: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "We apologize for any inconvenience caused.\n" +
            "Please contact us to reschedule your appointment.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            patientName, doctorName, date, time
        );

        sendEmailNotification(patientEmail, subject, body);
    }

    // Doctor email notifications
    public void sendDoctorAppointmentConfirmationEmail(String doctorEmail, String doctorName, String patientName, String date, String time) {
        String subject = "New Appointment Scheduled - Healthcare System";
        String body = String.format(
            "Dear Dr. %s,\n\n" +
            "A new appointment has been scheduled with you.\n\n" +
            "Appointment Details:\n" +
            "Patient: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Please review the patient's medical history before the appointment.\n" +
            "You can access patient details through the healthcare portal.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            doctorName, patientName, date, time
        );

        sendEmailNotification(doctorEmail, subject, body);
    }

    public void sendDoctorAppointmentReminderEmail(String doctorEmail, String doctorName, String patientName, String date, String time) {
        String subject = "Appointment Reminder - Healthcare System";
        String body = String.format(
            "Dear Dr. %s,\n\n" +
            "This is a reminder for your upcoming appointment.\n\n" +
            "Appointment Details:\n" +
            "Patient: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Please ensure you have reviewed the patient's medical records.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            doctorName, patientName, date, time
        );

        sendEmailNotification(doctorEmail, subject, body);
    }

    public void sendDoctorAppointmentCancellationEmail(String doctorEmail, String doctorName, String patientName, String date, String time) {
        String subject = "Appointment Cancellation Notice - Healthcare System";
        String body = String.format(
            "Dear Dr. %s,\n\n" +
            "An appointment has been cancelled.\n\n" +
            "Cancelled Appointment Details:\n" +
            "Patient: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "This time slot is now available for other patients.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            doctorName, patientName, date, time
        );

        sendEmailNotification(doctorEmail, subject, body);
    }

    // Doctor email notifications - completion
    public void sendDoctorAppointmentCompletionEmail(String doctorEmail, String doctorName, String patientName, String date, String time) {
        String subject = "Appointment Completed - Healthcare System";
        String body = String.format(
            "Dear Dr. %s,\n\n" +
            "An appointment has been completed successfully.\n\n" +
            "Completed Appointment Details:\n" +
            "Patient: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Please update the patient's medical records as necessary.\n" +
            "The next available time slot is now open for scheduling.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            doctorName, patientName, date, time
        );

        sendEmailNotification(doctorEmail, subject, body);
    }

    // Patient email notifications - completion
    public void sendPatientAppointmentCompletionEmail(String patientEmail, String patientName, String doctorName, String date, String time) {
        String subject = "Appointment Completed - Healthcare System";
        String body = String.format(
            "Dear %s,\n\n" +
            "Your appointment has been completed successfully.\n\n" +
            "Appointment Details:\n" +
            "Doctor: %s\n" +
            "Date: %s\n" +
            "Time: %s\n\n" +
            "Thank you for choosing our healthcare services.\n" +
            "Your medical records have been updated.\n" +
            "Please don't hesitate to contact us for any follow-up questions.\n\n" +
            "Best regards,\n" +
            "Healthcare System Team",
            patientName, doctorName, date, time
        );

        sendEmailNotification(patientEmail, subject, body);
    }

    // General email notification method
    public void sendGeneralEmailNotification(String recipientEmail, String subject, String message) {
        sendEmailNotification(recipientEmail, subject, message);
    }
}