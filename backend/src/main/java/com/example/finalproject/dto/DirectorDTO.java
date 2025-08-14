package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DirectorDTO {

    @Schema(description = "Unique identifier of the director", example = "42")
    private Long id;

    @Schema(description = "Name of the director", example = "Christopher Nolan")
    private String name;

}
