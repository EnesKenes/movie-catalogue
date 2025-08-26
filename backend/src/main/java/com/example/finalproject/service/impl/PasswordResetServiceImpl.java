package com.example.finalproject.service.impl;

import com.example.finalproject.entity.PasswordResetToken;
import com.example.finalproject.entity.User;
import com.example.finalproject.repository.PasswordResetTokenRepository;
import com.example.finalproject.repository.UserRepository;
import com.example.finalproject.service.EmailService;
import com.example.finalproject.service.PasswordResetService;
import com.example.finalproject.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PasswordResetServiceImpl implements PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;
    private final EmailService emailService;

    @Autowired
    public PasswordResetServiceImpl(PasswordResetTokenRepository tokenRepository,
                                    UserRepository userRepository,
                                    PasswordEncoder passwordEncoder,
                                    UserService userService,
                                    EmailService emailService) {

        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userService = userService;
        this.emailService = emailService;
    }

    @Override
    @Transactional
    public void createPasswordResetToken(User user, String token) {
        // Check if a token already exists for this user (regardless of used status)
        Optional<PasswordResetToken> existingOpt = tokenRepository.findFirstByUser(user);

        if (existingOpt.isPresent()) {
            // Update the existing token
            PasswordResetToken existing = existingOpt.get();
            existing.setToken(token);
            existing.setExpiryDate(LocalDateTime.now().plusMinutes(30));
            existing.setUsed(false); // reset to unused
            tokenRepository.save(existing);
        } else {
            // Create new token if none exists
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setToken(token);
            resetToken.setUser(user);
            resetToken.setExpiryDate(LocalDateTime.now().plusMinutes(30));
            resetToken.setUsed(false);
            tokenRepository.save(resetToken);
        }
    }


    @Override
    public boolean validatePasswordResetToken(String token) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token).orElse(null);
        return resetToken != null && !resetToken.isUsed() && !resetToken.getExpiryDate().isBefore(LocalDateTime.now());
    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid token"));

        if (resetToken.isUsed() || resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token expired or already used");
        }

        if (newPassword.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 8 characters long");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
    }

    @Override
    public String generateToken() {
        return UUID.randomUUID().toString();
    }

    @Override
    @Transactional
    public void initiatePasswordReset(String email) {
        User user = userService.getUserEntityByEmail(email);
        String token = generateToken();
        createPasswordResetToken(user, token);
        emailService.sendPasswordResetEmail(user.getEmail(), token);
    }


}
