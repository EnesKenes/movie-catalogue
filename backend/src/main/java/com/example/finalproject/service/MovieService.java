package com.example.finalproject.service;

import com.example.finalproject.dto.MovieDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface MovieService {

    public MovieDTO createMovie(MovieDTO movieDTO, MultipartFile imageFile);

    Page<MovieDTO> findAll(Pageable pageable);

    public MovieDTO findById(long id);

    Page<MovieDTO> findByTitle(String title, Pageable pageable);
    Page<MovieDTO> findByDirectorName(String directorName, Pageable pageable);
    Page<MovieDTO> findByGenre(String genre, Pageable pageable);
    Page<MovieDTO> findByYear(int year, Pageable pageable);

    public MovieDTO updateMovieById(long id, MovieDTO movieDTO, MultipartFile imageFile);

    public void deleteMovieById(long id);

    public void deleteMovieByTitle(String title);




}
