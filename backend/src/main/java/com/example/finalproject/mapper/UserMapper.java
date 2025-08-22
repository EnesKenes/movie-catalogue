package com.example.finalproject.mapper;

import com.example.finalproject.dto.UserDTO;
import com.example.finalproject.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
        componentModel = "spring",
        uses = {UserMovieListMapper.class})
public abstract class UserMapper {

    @Mapping(target = "password", ignore = true) // Do not expose password in DTO
    @Mapping(
            target = "userMovieLists",
            source = "userMovieLists") // Delegate to UserMovieListMapper
    public abstract UserDTO toUserDTO(User user);

    @Mapping(
            target = "userMovieLists",
            ignore = true) // Ignore when converting DTO to entity for now
    public abstract User toUser(UserDTO userDTO);
}
