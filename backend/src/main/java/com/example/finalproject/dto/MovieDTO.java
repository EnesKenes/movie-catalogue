package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MovieDTO {

    @Schema(description = "Unique identifier of the movie", example = "42")
    private Long id;

    @Schema(description = "Title of the movie", example = "The Matrix")
    private String title;

    @Schema(description = "Genre of the movie, made up of one string", example = "Action")
    private String genre;

    @Schema(description = "Year of release of the movie", example = "2012")
    private int year;

    @Schema(description = "Description of the movie")
    private String description;

    @Schema(
            description = "Path of the movie cover image",
            example = "http://localhost:8080/images/image.png")
    private String imagePath;

    @Schema(
            description =
                    "DTO object of the director of the movie, linked internally to actual director"
                            + " object")
    private DirectorDTO directorDTO;
}
