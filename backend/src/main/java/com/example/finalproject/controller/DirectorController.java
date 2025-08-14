package com.example.finalproject.controller;

import com.example.finalproject.dto.DirectorDTO;
import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.service.DirectorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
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

@RestController
@RequestMapping("/api/directors")
@Tag(name = "Directors", description = "Operations related to directors")
public class DirectorController {

    private final DirectorService directorService;

    @Autowired
    public DirectorController(DirectorService directorService) {
        this.directorService = directorService;
    }

    @Operation(
            summary = "Create a new director",
            description = "Adds a new director to the database. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "Director successfully created",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = DirectorDTO.class)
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
                    responseCode = "409",
                    description = "Director already exists",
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
    @PostMapping
    public ResponseEntity<DirectorDTO> createDirector(@RequestBody DirectorDTO directorDTO) {
        DirectorDTO createdDirector = directorService.createDirector(directorDTO);
        return new ResponseEntity<>(createdDirector, HttpStatus.CREATED);
    }

    @Operation(
            summary = "Retrieve all directors (paginated)",
            description = "Returns a paginated list of all directors. Accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Page of directors successfully retrieved",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Page.class)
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
    @GetMapping("/paged")
    public ResponseEntity<Page<DirectorDTO>> findAll(
            @Parameter(description = "Page number (0..N)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size", example = "10")
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<DirectorDTO> directors = directorService.findAll(pageable);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/by-name")
    public ResponseEntity<Page<DirectorDTO>> findByNamePaged(
            @RequestParam String title,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<DirectorDTO> directors = directorService.findByName(title, pageable);
        return ResponseEntity.ok(directors);
    }

    @Operation(
            summary = "Retrieve director by ID",
            description = "Returns a director with the given ID."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Director found",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = DirectorDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Director not found",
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
    public ResponseEntity<DirectorDTO> findById(@PathVariable long id) {
        DirectorDTO director = directorService.findById(id);
        if (director != null) {
            return ResponseEntity.ok(director);
        }
        return ResponseEntity.notFound().build();
    }

    @Operation(
            summary = "Search directors by name (paginated)",
            description = "Finds directors whose names contain the given string (case-insensitive), paginated."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Page of matching directors found",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Page.class)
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
    @GetMapping("/by-name")
    public ResponseEntity<Page<DirectorDTO>> findByName(
            @Parameter(description = "Name substring to search", example = "steven")
            @RequestParam String name,
            @Parameter(description = "Page number (0..N)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size", example = "10")
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<DirectorDTO> directors = directorService.findByName(name, pageable);
        return ResponseEntity.ok(directors);
    }

    @Operation(
            summary = "Update a director",
            description = "Updates the director with the given ID. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Director successfully updated",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = DirectorDTO.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Director not found",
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
    @PutMapping("/{id}")
    public ResponseEntity<DirectorDTO> updateDirector(@PathVariable long id, @RequestBody DirectorDTO directorDTO) {
        DirectorDTO updatedDirector = directorService.updateDirectorById(id, directorDTO);
        if (updatedDirector != null) {
            return ResponseEntity.ok(updatedDirector);
        }
        return ResponseEntity.notFound().build();
    }

    @Operation(
            summary = "Delete director by ID",
            description = "Deletes the director with the specified ID. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Director successfully deleted"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Director not found",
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
    public ResponseEntity<Void> deleteDirectorById(@PathVariable long id) {
        directorService.deleteDirectorById(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(
            summary = "Delete director by name",
            description = "Deletes the director with the specified name. Only accessible to Admin."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Director successfully deleted"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Director not found",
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
    @DeleteMapping("/name/{name}")
    public ResponseEntity<Void> deleteDirectorByName(@PathVariable String name) {
        directorService.deleteDirectorByName(name);
        return ResponseEntity.noContent().build();
    }
}
