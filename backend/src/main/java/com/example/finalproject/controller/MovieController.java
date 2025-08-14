package com.example.finalproject.controller;

import com.example.finalproject.dto.ErrorResponseDTO;
import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.service.MovieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
@Tag(name = "Movies", description = "Operations related to movies")
public class MovieController {

    private final MovieService movieService;

    @Autowired
    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @Operation(
            summary = "Create a new movie",
            description = "Adds a new movie to the database, optionally with an image upload. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Movie successfully created",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = MovieDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid input data or invalid image format",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema()
                    )
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Movie already exists",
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
    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<MovieDTO> createMovie(
            @RequestPart("movie") MovieDTO movieDTO,
            @RequestPart(value = "image", required = false) MultipartFile imageFile) {

        MovieDTO createdMovie = movieService.createMovie(movieDTO, imageFile);
        return new ResponseEntity<>(createdMovie, HttpStatus.CREATED);
    }


    @Operation(
            summary = "Retrieve paged movies",
            description = "Returns a paginated list of movies."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Page of movies successfully retrieved",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Page.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(schema = @Schema(implementation = ErrorResponseDTO.class))
            )
    })
    @GetMapping("/paged")
    public ResponseEntity<Page<MovieDTO>> findAllPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MovieDTO> pagedMovies = movieService.findAll(pageable);
        return ResponseEntity.ok(pagedMovies);
    }

    @Operation(
            summary = "Retrieve movie by ID",
            description = "Returns a movie with the given ID."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Movie found",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = MovieDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Movie not found",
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
    @GetMapping("/{id}")
    public ResponseEntity<MovieDTO> findById(@PathVariable long id) {
        MovieDTO movie = movieService.findById(id);
        if (movie != null) {
            return ResponseEntity.ok(movie);
        }
        return ResponseEntity.notFound().build();
    }

    @Operation(summary = "Search movies by title (paginated)",
            description = "Finds movies with titles containing the given string, paginated.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Matching movies found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = MovieDTO.class))),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/by-title")
    public ResponseEntity<Page<MovieDTO>> findByTitlePaged(
            @RequestParam String title,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MovieDTO> movies = movieService.findByTitle(title, pageable);
        return ResponseEntity.ok(movies);
    }

    @Operation(summary = "Search movies by director name (paginated)",
            description = "Finds movies by director name, paginated.")
    @GetMapping("/by-director")
    public ResponseEntity<Page<MovieDTO>> findByDirectorNamePaged(
            @RequestParam String directorName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MovieDTO> movies = movieService.findByDirectorName(directorName, pageable);
        return ResponseEntity.ok(movies);
    }

    @Operation(summary = "Search movies by genre (paginated)",
            description = "Finds movies by genre, paginated.")
    @GetMapping("/by-genre")
    public ResponseEntity<Page<MovieDTO>> findByGenrePaged(
            @RequestParam String genre,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MovieDTO> movies = movieService.findByGenre(genre, pageable);
        return ResponseEntity.ok(movies);
    }

    @Operation(summary = "Search movies by release year (paginated)",
            description = "Finds movies by release year, paginated.")
    @GetMapping("/by-year")
    public ResponseEntity<Page<MovieDTO>> findByYearPaged(
            @RequestParam int year,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MovieDTO> movies = movieService.findByYear(year, pageable);
        return ResponseEntity.ok(movies);
    }

    @Operation(
            summary = "Update a movie",
            description = "Updates the movie with the given ID. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Movie successfully updated",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = MovieDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Movie not found",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema()
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid input data",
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
    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public ResponseEntity<MovieDTO> updateMovieById(
            @PathVariable long id,
            @RequestPart("movie") MovieDTO movieDTO,
            @RequestPart(value = "image", required = false) MultipartFile imageFile) {

        MovieDTO updatedMovie = movieService.updateMovieById(id, movieDTO, imageFile);
        if (updatedMovie != null) {
            return ResponseEntity.ok(updatedMovie);
        }
        return ResponseEntity.notFound().build();
    }


    @Operation(
            summary = "Delete movie by ID",
            description = "Deletes the movie with the specified ID. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Movie successfully deleted"),
            @ApiResponse(
                    responseCode = "404",
                    description = "Movie not found",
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
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovieById(@PathVariable long id) {
        movieService.deleteMovieById(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(
            summary = "Delete movie by title",
            description = "Deletes the movie with the specified title. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Movie successfully deleted"),
            @ApiResponse(
                    responseCode = "404",
                    description = "Movie not found",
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
    @DeleteMapping("/title/{title}")
    public ResponseEntity<Void> deleteMovieByTitle(@PathVariable String title) {
        movieService.deleteMovieByTitle(title);
        return ResponseEntity.noContent().build();
    }
}
