package com.example.finalproject.mapper;

import com.example.finalproject.dto.UserMovieListDTO;
import com.example.finalproject.entity.UserMovieList;
import java.util.Set;
import java.util.stream.Collectors;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMovieListMapper {

    @Mapping(target = "movieId", source = "movie.id")
    UserMovieListDTO toUserMovieListDTO(UserMovieList userMovieList);

    default Set<UserMovieListDTO> toUserMovieListDTOs(Set<UserMovieList> userMovieLists) {
        if (userMovieLists == null) {
            return null;
        }
        return userMovieLists.stream().map(this::toUserMovieListDTO).collect(Collectors.toSet());
    }
}
