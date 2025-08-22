package com.example.finalproject.service.impl;

import com.example.finalproject.dto.RatingDTO;
import com.example.finalproject.entity.Movie;
import com.example.finalproject.entity.Rating;
import com.example.finalproject.entity.User;
import com.example.finalproject.mapper.RatingMapper;
import com.example.finalproject.repository.RatingRepository;
import com.example.finalproject.service.RatingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class RatingServiceImpl implements RatingService {

    private final RatingRepository ratingRepository;
    private final RatingMapper ratingMapper;

    @Autowired
    public RatingServiceImpl(RatingRepository ratingRepository, RatingMapper ratingMapper) {
        this.ratingRepository = ratingRepository;
        this.ratingMapper = ratingMapper;
    }

    public RatingDTO addOrUpdateRating(RatingDTO ratingDTO) {
        double value = ratingDTO.getRating();

        // Validate rating: 0–5 and 0.5 increments
        if (value < 0 || value > 5 || value % 0.5 != 0) {
            throw new IllegalArgumentException(
                    "Rating must be between 0 and 5 in 0.5 increments");
        }

        // Check if the user has already rated this movie
        Optional<Rating> existing = ratingRepository
                .findByUserIdAndMovieId(
                        ratingDTO.getUser().getId(),
                        ratingDTO.getMovie().getId());

        // Use builder to create new Rating if not present
        Rating rating = existing.orElse(
                Rating.builder()
                        .user(User.builder().id(ratingDTO.getUser().getId()).build())
                        .movie(Movie.builder().id(ratingDTO.getMovie().getId()).build())
                        .build()
        );

        // Set/update rating value
        rating.setRating(value);

        // Save and return DTO
        Rating saved = ratingRepository.save(rating);
        return ratingMapper.toDTO(saved);
    }

    public Double getAverageRating(Long movieId) {
        Double avg = ratingRepository.findAverageRatingByMovieId(movieId);
        return avg != null ? avg : 0.0;
    }

    public RatingDTO getUserRating(Long userId, Long movieId) {
        return ratingRepository.findByUserIdAndMovieId(userId, movieId)
                .map(ratingMapper::toDTO)
                .orElse(null);
    }
}
