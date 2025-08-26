package com.example.finalproject.service.impl;

import com.example.finalproject.dto.UserDTO;
import com.example.finalproject.entity.Role;
import com.example.finalproject.entity.User;
import com.example.finalproject.exception.ResourceNotFoundException;
import com.example.finalproject.mapper.UserMapper;
import com.example.finalproject.repository.RoleRepository;
import com.example.finalproject.repository.UserRepository;
import com.example.finalproject.service.UserService;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;

    @Autowired
    public UserServiceImpl(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            UserMapper userMapper) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional
    public UserDTO createUser(UserDTO userDTO) {
        boolean exists = userRepository.existsByUsername(userDTO.getUsername());
        if (exists) {
            throw new IllegalStateException(
                    "User with username '" + userDTO.getUsername() + "' already exists.");
        }

        User user = userMapper.toUser(userDTO);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Fetch persistent roles by name and set them to user
        Set<Role> managedRoles =
                userDTO.getRoles().stream()
                        .map(
                                roleDto ->
                                        roleRepository
                                                .findByName(roleDto.getName())
                                                .orElseThrow(
                                                        () ->
                                                                new ResourceNotFoundException(
                                                                        "Role not found: "
                                                                                + roleDto
                                                                                        .getName())))
                        .collect(Collectors.toSet());

        user.setRoles(managedRoles);

        userRepository.save(user);

        return userMapper.toUserDTO(user);
    }

    @Override
    public Page<UserDTO> findAll(Pageable pageable) {
        return userRepository.findAll(pageable).map(userMapper::toUserDTO);
    }

    @Override
    public User getUserEntityByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
    }

    @Override
    public UserDTO findByEmail(String email) {
        return userMapper.toUserDTO(
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "User with email '"
                                                        + email
                                                        + "' not found.")));
    }

    @Override
    public UserDTO findByUsername(String username) {
        return userMapper.toUserDTO(
                userRepository
                        .findByUsername(username)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "User with username '"
                                                        + username
                                                        + "' not found.")));
    }

    @Override
    public List<UserDTO> findUsersByUsernameContaining(String username) {
        List<User> users =
                userRepository
                        .findByUsernameContainingIgnoreCase(username)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "No users found with username containing: "
                                                        + username));

        return users.stream().map(userMapper::toUserDTO).collect(Collectors.toList());
    }

    // If the UserDto from the body has a different username, it will still be updated
    @Override
    @Transactional
    public UserDTO updateUserByUsername(String username, UserDTO userDTO) {
        User user =
                userRepository
                        .findByUsername(username)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "User with username '"
                                                        + username
                                                        + "' not found."));

        // Only update password if it's non-null and non-empty
        if (userDTO.getPassword() != null && !userDTO.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        }

        // You probably want to update other fields like username and roles here as well:
        if (userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()) {
            user.setUsername(userDTO.getUsername());
        }

        if (userDTO.getRoles() != null && !userDTO.getRoles().isEmpty()) {
            Set<Role> managedRoles =
                    userDTO.getRoles().stream()
                            .map(
                                    roleDto ->
                                            roleRepository
                                                    .findByName(roleDto.getName())
                                                    .orElseThrow(
                                                            () ->
                                                                    new ResourceNotFoundException(
                                                                            "Role not found: "
                                                                                    + roleDto
                                                                                            .getName())))
                            .collect(Collectors.toSet());
            user.setRoles(managedRoles);
        }

        User updatedUser = userRepository.save(user);

        return userMapper.toUserDTO(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUserByUsername(String username) {
        int deletedCount = userRepository.deleteByUsername(username);
        if (deletedCount == 0) {
            throw new ResourceNotFoundException("User not found with username: " + username);
        }
    }

    public UserDTO findByUsernameOrEmail(String identifier) {
        User user = userRepository.findByUsername(identifier)
                .orElseGet(() -> userRepository.findByEmail(identifier)
                        .orElseThrow(() -> new UsernameNotFoundException("User not found")));

        return userMapper.toUserDTO(user);
    }

    @Transactional
    @Override
    public void checkAndCreateAdmin() {
        String adminUsername = System.getenv("SPRING_ADMIN_USERNAME");
        String adminPassword = System.getenv("SPRING_ADMIN_PASSWORD");

        if (adminUsername == null || adminUsername.isEmpty()) {
            throw new IllegalStateException(
                    "Environment variable SPRING_ADMIN_USERNAME must be set");
        }
        if (adminPassword == null || adminPassword.isEmpty()) {
            throw new IllegalStateException(
                    "Environment variable SPRING_ADMIN_PASSWORD must be set");
        }

        Optional<User> existingAdminOpt = userRepository.findByUsername(adminUsername);
        Optional<Role> adminRole = roleRepository.findByName("ADMIN");

        if (adminRole.isEmpty()) {
            throw new ResourceNotFoundException("Role 'ADMIN' not found.");
        }

        if (existingAdminOpt.isEmpty()) {
            User newAdmin = User.builder()
                    .username(adminUsername)
                    .email("admin@admin.com") // 👈 fixed email for admin
                    .password(passwordEncoder.encode(adminPassword))
                    .roles(Set.of(adminRole.get()))
                    .build();

            userRepository.save(newAdmin);
        }
    }

}
