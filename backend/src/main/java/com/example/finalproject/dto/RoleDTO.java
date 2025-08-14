package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoleDTO {

    @Schema(description = "Id of the role", example = "2")
    private Long id;

    @Schema(description = "Name of the role", example = "USER")
    private String name;

}
