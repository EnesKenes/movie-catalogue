package com.example.finalproject.repository;

import com.example.finalproject.entity.Director;
import com.example.finalproject.entity.Movie;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    Optional<Movie> findByTitle(String title);

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> findByDirector_NameIgnoreCase(String directorName);

    List<Movie> findByGenreIgnoreCase(String genre);

    List<Movie> findByYear(int year);

    Page<Movie> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Page<Movie> findByDirector_NameContainingIgnoreCase(String directorName, Pageable pageable);

    Page<Movie> findByGenreContainingIgnoreCase(String genre, Pageable pageable);

    Page<Movie> findByYear(int year, Pageable pageable);

    List<Movie> findByDirector(Director director);

}
