package com.example.finalproject.controller;

import com.example.finalproject.dto.ErrorResponseDTO;
import com.example.finalproject.dto.UserDTO;
import com.example.finalproject.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "Operations related to users")
public class UserController {

    UserService userService;

    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @Operation(summary = "Create a new user", description = "Registers a new user in the system.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "201",
                description = "User successfully created",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = UserDTO.class))),
        @ApiResponse(
                responseCode = "400",
                description = "Invalid input data",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "409",
                description = "Username already exists",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @PostMapping
    public ResponseEntity<UserDTO> createUser(@RequestBody UserDTO userDTO) {
        UserDTO createdUser = userService.createUser(userDTO);
        return new ResponseEntity<>(createdUser, HttpStatus.CREATED);
    }

    @Operation(
            summary = "Retrieve paginated users",
            description = "Returns paginated list of users.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Paged list of users",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema =
                                        @Schema(
                                                implementation =
                                                        org.springframework.data.domain.Page
                                                                .class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @GetMapping("/paged")
    public ResponseEntity<Page<UserDTO>> findAllPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<UserDTO> pagedUsers = userService.findAll(pageable);
        return ResponseEntity.ok(pagedUsers);
    }

    @Operation(
            summary = "Find user by username",
            description = "Retrieves the details of a user with the specified username.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "User found",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = UserDTO.class))),
        @ApiResponse(
                responseCode = "404",
                description = "User not found",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @GetMapping("/{username}")
    public ResponseEntity<UserDTO> findUserByUsername(@PathVariable String username) {
        UserDTO user = userService.findByUsername(username);
        if (user != null) {
            return ResponseEntity.ok(user);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(
            summary = "Search users by partial username",
            description =
                    "Finds all users whose usernames contain the specified string"
                            + " (case-insensitive).")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Matching users found",
                content =
                        @Content(
                                mediaType = "application/json",
                                array =
                                        @ArraySchema(
                                                schema = @Schema(implementation = UserDTO.class)))),
        @ApiResponse(
                responseCode = "404",
                description = "No matching users found",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @GetMapping("/search/{username}")
    public ResponseEntity<List<UserDTO>> searchUsersByUsername(@PathVariable String username) {
        List<UserDTO> users = userService.findUsersByUsernameContaining(username);
        return ResponseEntity.ok(users);
    }

    @Operation(
            summary = "Update user by username",
            description = "Updates the username, password, and roles of the user if provided.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "User successfully updated",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = UserDTO.class))),
        @ApiResponse(
                responseCode = "404",
                description = "User not found",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "400",
                description = "Invalid input data",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @PutMapping("/{username}")
    public ResponseEntity<UserDTO> updateUserByUsername(
            @PathVariable String username, @RequestBody UserDTO userDTO) {
        UserDTO updatedUser = userService.updateUserByUsername(username, userDTO);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(
            summary = "Delete user by username",
            description = "Deletes the user with the specified username.")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "User successfully deleted"),
        @ApiResponse(
                responseCode = "404",
                description = "User not found",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class))),
        @ApiResponse(
                responseCode = "500",
                description = "Internal server error",
                content =
                        @Content(
                                mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponseDTO.class)))
    })
    @DeleteMapping("/{username}")
    public ResponseEntity<Void> deleteUserByUsername(@PathVariable String username) {
        userService.deleteUserByUsername(username);
        return ResponseEntity.noContent().build();
    }
}
