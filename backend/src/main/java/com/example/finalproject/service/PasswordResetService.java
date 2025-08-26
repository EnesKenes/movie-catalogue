package com.example.finalproject.service;

import com.example.finalproject.entity.User;

public interface PasswordResetService {

    void createPasswordResetToken(User user, String token);

    boolean validatePasswordResetToken(String token);

    void resetPassword(String token, String newPassword);

    String generateToken();

    void initiatePasswordReset(String email);

}
