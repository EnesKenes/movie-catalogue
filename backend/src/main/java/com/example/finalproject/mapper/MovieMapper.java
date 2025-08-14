package com.example.finalproject.mapper;

import com.example.finalproject.dto.DirectorDTO;
import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.entity.Director;
import com.example.finalproject.entity.Movie;
import com.example.finalproject.repository.DirectorRepository;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

@Mapper(componentModel = "spring")
public abstract class MovieMapper {

    // Not sure how to properly autowire in abstract class
    @Autowired
    protected DirectorRepository directorRepository;

    @Autowired
    protected String dynamicBaseUrl; // <-- inject our dynamic bean

//    @Value("${app.base-url}")
//    private String baseUrl;

    @Mapping(target = "directorDTO", source = "director", qualifiedByName = "directorToDirectorDTO")
    @Mapping(target = "imagePath", source = "imagePath", qualifiedByName = "prependBaseUrlToImagePath")
    public abstract MovieDTO toMovieDTO(Movie movie);

    @Mapping(target = "director", source = "directorDTO", qualifiedByName = "directorDTOToDirector")
    public abstract Movie toMovie(MovieDTO movieDTO);

    @Named("directorToDirectorDTO")
    DirectorDTO directorToDirectorDTO(Director director) {
        if (director == null) return null;
        return DirectorDTO.builder()
                .id(director.getId())
                .name(director.getName())
                .build();
    }

    @Named("directorDTOToDirector")
    Director directorDTOToDirector(DirectorDTO dto) {
        if (dto == null || dto.getId() == null) return null;
        return directorRepository.findById(dto.getId())
                .orElseThrow(() -> new RuntimeException("Director not found with id " + dto.getId()));
    }

    @Named("prependBaseUrlToImagePath")
    String prependBaseUrlToImagePath(String imagePath) {
        if (imagePath == null || imagePath.isEmpty()) return null;
        if (imagePath.startsWith("http")) return imagePath;
        return dynamicBaseUrl + imagePath;
    }
}
