package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {

    @Schema(description = "Unique identifier of the user", example = "42")
    private Long id;

    @Schema(description = "Username of the user", example = "user1")
    private String username;

    @Schema(
            description =
                    "Password of the user, only used when registering a new user and never returned"
                            + " in a response")
    private String password;

    @Schema(description = "DTO objects of the roles the user has")
    private Set<RoleDTO> roles;

    @Schema(
            description =
                    "DTO objects of the movies registered to the user's watch list or favorites"
                            + " list")
    private Set<UserMovieListDTO> userMovieLists;
}
