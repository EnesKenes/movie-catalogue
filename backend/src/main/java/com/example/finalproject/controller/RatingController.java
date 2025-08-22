package com.example.finalproject.controller;

import com.example.finalproject.dto.RatingDTO;
import com.example.finalproject.service.RatingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    private final RatingService ratingService;

    @Autowired
    public RatingController(RatingService ratingService) {
        this.ratingService = ratingService;
    }

    @Operation(
            summary = "Add or update a movie rating",
            description = "Allows a user to rate a movie. If the user has already rated the movie, "
                    + "the existing rating is updated.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Rating successfully added or updated",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = RatingDTO.class))),
            @ApiResponse(responseCode = "400", description = "Invalid rating value"),
            @ApiResponse(responseCode = "404", description = "User or Movie not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping
    public ResponseEntity<RatingDTO> rateMovie(@RequestBody RatingDTO ratingDTO) {
        RatingDTO savedRating = ratingService.addOrUpdateRating(ratingDTO);
        return ResponseEntity.ok(savedRating);
    }

    @Operation(
            summary = "Get average rating for a movie",
            description = "Returns the average rating for a given movie, calculated from all users' ratings.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Average rating successfully retrieved",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Double.class))),
            @ApiResponse(responseCode = "404", description = "Movie not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/movie/{movieId}/average")
    public ResponseEntity<Double> getAverage(@PathVariable Long movieId) {
        Double avg = ratingService.getAverageRating(movieId);
        return ResponseEntity.ok(avg);
    }

    @Operation(
            summary = "Get a user's rating for a movie",
            description = "Returns the rating that a specific user gave to a specific movie, if any.")
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "User rating successfully retrieved",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = RatingDTO.class))),
            @ApiResponse(responseCode = "404", description = "User or Movie not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/movie/{movieId}/user/{userId}")
    public ResponseEntity<RatingDTO> getUserRating(
            @PathVariable Long userId,
            @PathVariable Long movieId) {
        RatingDTO userRating = ratingService.getUserRating(userId, movieId);
        return ResponseEntity.ok(userRating);
    }
}
