package com.example.finalproject.mapper;

import com.example.finalproject.dto.RatingDTO;
import com.example.finalproject.entity.Rating;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring", uses = {UserMapper.class, MovieMapper.class})
public interface RatingMapper {

    RatingDTO toDTO(Rating rating);
    Rating toEntity(RatingDTO ratingDTO);

}
