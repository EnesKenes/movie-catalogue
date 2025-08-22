package com.example.finalproject.service;

import com.example.finalproject.dto.RatingDTO;

public interface RatingService {

    public RatingDTO addOrUpdateRating(RatingDTO ratingDTO);

    public Double getAverageRating(Long movieId);

    public RatingDTO getUserRating(Long userId, Long movieId);

}
