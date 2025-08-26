package com.example.finalproject.service;

import com.example.finalproject.dto.UserDTO;
import java.util.List;

import com.example.finalproject.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {

    UserDTO createUser(UserDTO userDTO);

    Page<UserDTO> findAll(Pageable pageable);

    UserDTO findByEmail(String email);

    // For internal use
    User getUserEntityByEmail(String email);

    UserDTO findByUsername(String username);

    List<UserDTO> findUsersByUsernameContaining(String username);

    UserDTO updateUserByUsername(String username, UserDTO userDTO);

    void deleteUserByUsername(String username);

    public UserDTO findByUsernameOrEmail(String identifier);

    void checkAndCreateAdmin();
}
