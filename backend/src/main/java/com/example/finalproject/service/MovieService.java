package com.example.finalproject.service;

import com.example.finalproject.dto.MovieDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface MovieService {

    MovieDTO createMovie(MovieDTO movieDTO, MultipartFile imageFile);

    Page<MovieDTO> findAll(Pageable pageable);

    Page<MovieDTO> findAllFiltered(String title, String directorName, String genre, Integer year, Pageable pageable);

    MovieDTO findById(long id);

    Page<MovieDTO> findByTitle(String title, Pageable pageable);

    Page<MovieDTO> findByDirectorName(String directorName, Pageable pageable);

    Page<MovieDTO> findByGenre(String genre, Pageable pageable);

    Page<MovieDTO> findByYear(int year, Pageable pageable);

    MovieDTO updateMovieById(long id, MovieDTO movieDTO, MultipartFile imageFile);

    void deleteMovieById(long id);

    void deleteMovieByTitle(String title);
}
