package com.example.finalproject.mapper;

import com.example.finalproject.dto.DirectorDTO;
import com.example.finalproject.entity.Director;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface DirectorMapper {

    DirectorDTO toDirectorDTO(Director director);

    // ignore movies to avoid infinite recursion
    @Mapping(target = "movies", ignore = true)
    @Mapping(target = "id", ignore = true)      // don't copy id from DTO
    Director toDirector(DirectorDTO directorDTO);
}
