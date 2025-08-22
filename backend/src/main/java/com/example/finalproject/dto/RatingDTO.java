package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RatingDTO {

    @Schema(description = "Unique identifier of the rating", example = "1")
    private Long id;

    @Schema(description = "User who rated the movie")
    private UserDTO user;

    @Schema(description = "Movie that was rated")
    private MovieDTO movie;

    @Schema(description = "Rating given to the movie, 0-5 with 0.5 increments", example = "4.5")
    @Min(0)
    @Max(5)
    private double rating;
}
