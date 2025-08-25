package com.example.finalproject.controller;

import com.example.finalproject.dto.UserDTO;
import com.example.finalproject.dto.auth.AuthRequest;
import com.example.finalproject.dto.auth.AuthResponse;
import com.example.finalproject.security.JwtUtil;
import com.example.finalproject.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @Autowired
    public AuthController(
            AuthenticationManager authenticationManager,
            UserDetailsService userDetailsService,
            JwtUtil jwtUtil,
            UserService userService) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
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
}
