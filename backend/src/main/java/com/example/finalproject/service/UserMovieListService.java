package com.example.finalproject.service;

import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.entity.ListType;

import java.util.List;

public interface UserMovieListService {

    List<MovieDTO> getList(Long userId, ListType listType);

    void addMovie(Long userId, Long movieId, ListType listType);

    void removeMovie(Long userId, Long movieId, ListType listType);
}
