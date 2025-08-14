package com.example.finalproject.controller;

import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.entity.ListType;
import com.example.finalproject.service.UserMovieListService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Controller for assigning movies to users either watchlist or favorite list (WATCHLIST, FAVORITE)
@RestController
@RequestMapping("/api/lists")
@Tag(name = "Movie List Elements", description = "Operations related to movie lists of users")
public class UserMovieListController {

    private final UserMovieListService listService;

    public UserMovieListController(UserMovieListService listService) {
        this.listService = listService;
    }

    @Operation(
            summary = "Retrieve user's movie list",
            description = "Returns all movies in a specified user's list (WATCHLIST or FAVORITE)."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "List retrieved successfully",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = MovieDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User or list not found",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema()
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema()
                    )
            )
    })
    @GetMapping("/{userId}/{listType}")
    public List<MovieDTO> getList(@PathVariable Long userId, @PathVariable ListType listType) {
        return listService.getList(userId, listType);
    }

    @Operation(
            summary = "Add a movie to user's list",
            description = "Adds a movie to the specified user's list (WATCHLIST or FAVORITE)."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Movie successfully added to the list",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User or movie not found",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid list type or input",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Movie already exists in the list",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content()
            )
    })
    @PostMapping("/{userId}/{listType}/{movieId}")
    public void addMovie(@PathVariable Long userId,
                         @PathVariable ListType listType,
                         @PathVariable Long movieId) {
        listService.addMovie(userId, movieId, listType);
    }

    @Operation(
            summary = "Remove a movie from user's list",
            description = "Removes a movie from the specified user's list (WATCHLIST or FAVORITE)."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Movie successfully removed from the list",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "User or movie not found in the list",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid list type or input",
                    content = @Content()
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content()
            )
    })
    @DeleteMapping("/{userId}/{listType}/{movieId}")
    public void removeMovie(@PathVariable Long userId,
                            @PathVariable ListType listType,
                            @PathVariable Long movieId) {
        listService.removeMovie(userId, movieId, listType);
    }
}
