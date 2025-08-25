package com.example.finalproject.repository;

import com.example.finalproject.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Page<User> findAll(Pageable pageable);

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    int deleteByUsername(String username);

    Optional<List<User>> findByUsernameContainingIgnoreCase(String username);

    Optional<User> findByEmail(String email);

}
