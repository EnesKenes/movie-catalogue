package com.example.finalproject.repository;

import com.example.finalproject.entity.PasswordResetToken;
import com.example.finalproject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByToken(String token);

    Optional<PasswordResetToken> findFirstByUserAndUsedFalse(User user);

    Optional<PasswordResetToken> findFirstByUser(User user);
}
