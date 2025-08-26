package com.example.finalproject.controller;

import com.example.finalproject.dto.UserDTO;
import com.example.finalproject.dto.auth.AuthRequest;
import com.example.finalproject.dto.auth.AuthResponse;
import com.example.finalproject.entity.User;
import com.example.finalproject.security.JwtUtil;
import com.example.finalproject.service.EmailService;
import com.example.finalproject.service.PasswordResetService;
import com.example.finalproject.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@Tag(
        name = "Authentication",
        description = "Operations related to user authentication and JWT tokens")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UserService userService;
    private final PasswordResetService passwordResetService;

    @Autowired
    public AuthController(
            AuthenticationManager authenticationManager,
            UserDetailsService userDetailsService,
            JwtUtil jwtUtil,
            UserService userService,
            PasswordResetService passwordResetService,
            EmailService emailService) {

        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
        this.passwordResetService = passwordResetService;
    }

    @Operation(summary = "User login", description = "Authenticates user and returns a JWT token.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Successfully authenticated, JWT token returned",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = AuthResponse.class))),
        @ApiResponse(
                responseCode = "401",
                description = "Invalid username or password",
                content = @Content),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content = @Content)
    })
    @PostMapping("/login")
    public AuthResponse login(@RequestBody AuthRequest authRequest) throws Exception {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            authRequest.getUsername(), authRequest.getPassword()));
        } catch (AuthenticationException e) {
            throw new Exception("Invalid username or password");
        }

        final UserDetails userDetails =
                userDetailsService.loadUserByUsername(authRequest.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);

        UserDTO userDTO = userService.findByUsernameOrEmail(authRequest.getUsername());

        return new AuthResponse(jwt, userDTO); // pass whole DTO now
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        try {
            passwordResetService.initiatePasswordReset(email); // handle token creation and mailing
        } catch (UsernameNotFoundException e) {
            // Do nothing, still return OK to prevent user enumeration
        }

        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");

        passwordResetService.resetPassword(token, newPassword);

        return ResponseEntity.ok(Map.of("message", "Password successfully reset"));
    }

}
