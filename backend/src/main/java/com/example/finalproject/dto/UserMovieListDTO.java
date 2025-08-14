package com.example.finalproject.dto;


import com.example.finalproject.entity.ListType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserMovieListDTO {

    @Schema(description = "Unique identifier of the movie", example = "3")
    private Long movieId;

    @Schema(description = "Type of list element", example = "WATCHLIST")
    private ListType listType;
}
