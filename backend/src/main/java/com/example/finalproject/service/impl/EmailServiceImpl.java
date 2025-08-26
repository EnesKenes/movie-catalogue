package com.example.finalproject.service.impl;

import com.example.finalproject.entity.User;
import com.example.finalproject.service.EmailService;
import com.example.finalproject.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;
    private final UserService userService;  // for getting the username

    @Autowired
    public EmailServiceImpl(JavaMailSender mailSender, UserService userService) {
        this.mailSender = mailSender;
        this.userService = userService;
    }

    @Override
    public void sendPasswordResetEmail(String to, String token) {
        String resetUrl = "http://localhost:3000/reset-password?token=" + token;
        // Update frontend URL & port if needed

        User user = userService.getUserEntityByEmail(to);
        String username = user != null ? user.getUsername() : "User";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("CinePortal Password Reset Request");
        message.setText(
                "Hello " + username + ",\n\n" +
                        "We received a request to reset your password for your CinePortal account.\n\n" +
                        "Click the link below to set a new password:\n" +
                        resetUrl + "\n\n" +
                        "This link will expire in 30 minutes.\n\n" +
                        "If you did not request a password reset, you can ignore this email.\n\n" +
                        "Best regards,\n" +
                        "The CinePortal Team"
        );

        mailSender.send(message);
    }
}
