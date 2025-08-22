package com.example.finalproject.service.impl;

import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.entity.ListType;
import com.example.finalproject.entity.Movie;
import com.example.finalproject.entity.User;
import com.example.finalproject.entity.UserMovieList;
import com.example.finalproject.exception.ResourceNotFoundException;
import com.example.finalproject.mapper.MovieMapper;
import com.example.finalproject.repository.MovieRepository;
import com.example.finalproject.repository.UserMovieListRepository;
import com.example.finalproject.repository.UserRepository;
import com.example.finalproject.service.UserMovieListService;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserMovieListServiceImpl implements UserMovieListService {

    private final UserMovieListRepository listRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final MovieMapper movieMapper;

    @Autowired
    public UserMovieListServiceImpl(
            UserMovieListRepository listRepository,
            UserRepository userRepository,
            MovieRepository movieRepository,
            MovieMapper movieMapper) {
        this.listRepository = listRepository;
        this.userRepository = userRepository;
        this.movieRepository = movieRepository;
        this.movieMapper = movieMapper;
    }

    @Override
    public List<MovieDTO> getList(Long userId, ListType listType) {
        return listRepository.findByUserIdAndListType(userId, listType).stream()
                .map(UserMovieList::getMovie)
                .map(movieMapper::toMovieDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void addMovie(Long userId, Long movieId, ListType listType) {
        if (listRepository
                .findByUserIdAndMovieIdAndListType(userId, movieId, listType)
                .isPresent()) {
            return; // movie already in list
        }

        User user =
                userRepository
                        .findById(userId)
                        .orElseThrow(
                                () -> new ResourceNotFoundException("User not found: " + userId));

        Movie movie =
                movieRepository
                        .findById(movieId)
                        .orElseThrow(
                                () -> new ResourceNotFoundException("Movie not found: " + movieId));

        UserMovieList entry =
                UserMovieList.builder().user(user).movie(movie).listType(listType).build();

        listRepository.save(entry);
    }

    @Override
    @Transactional
    public void removeMovie(Long userId, Long movieId, ListType listType) {
        listRepository.deleteByUserIdAndMovieIdAndListType(userId, movieId, listType);
    }
}
