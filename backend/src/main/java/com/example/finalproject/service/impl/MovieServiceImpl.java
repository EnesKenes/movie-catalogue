package com.example.finalproject.service.impl;

import com.example.finalproject.dto.MovieDTO;
import com.example.finalproject.entity.Director;
import com.example.finalproject.entity.Movie;
import com.example.finalproject.entity.UserMovieList;
import com.example.finalproject.exception.ResourceNotFoundException;
import com.example.finalproject.mapper.MovieMapper;
import com.example.finalproject.repository.DirectorRepository;
import com.example.finalproject.repository.MovieRepository;
import com.example.finalproject.repository.UserMovieListRepository;
import com.example.finalproject.service.MovieService;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MovieServiceImpl implements MovieService {

    private final MovieRepository movieRepository;
    private final DirectorRepository directorRepository;
    private final UserMovieListRepository userMovieListRepository;
    private final MovieMapper movieMapper;
    private final Path imageStorageLocation;

    @Autowired
    public MovieServiceImpl(
            MovieRepository movieRepository,
            DirectorRepository directorRepository,
            MovieMapper movieMapper,
            UserMovieListRepository userMovieListRepository) {

        this.movieRepository = movieRepository;
        this.directorRepository = directorRepository;
        this.movieMapper = movieMapper;
        this.userMovieListRepository = userMovieListRepository;
        this.imageStorageLocation = Paths.get("movie-images").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.imageStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create directory for storing images", ex);
        }
    }

    @Override
    @Transactional
    public MovieDTO createMovie(MovieDTO movieDTO, MultipartFile imageFile) {
        try {
            Movie movie = movieMapper.toMovie(movieDTO);

            if (imageFile != null && !imageFile.isEmpty()) {
                String fileName =
                        System.currentTimeMillis()
                                + "_"
                                + Paths.get(Objects.requireNonNull(imageFile.getOriginalFilename()))
                                        .getFileName()
                                        .toString();
                Path targetLocation = this.imageStorageLocation.resolve(fileName);
                Files.copy(
                        imageFile.getInputStream(),
                        targetLocation,
                        StandardCopyOption.REPLACE_EXISTING);

                movie.setImagePath("/images/" + fileName); // store relative path to access image
            }

            Movie saved = movieRepository.save(movie);
            return movieMapper.toMovieDTO(saved);

        } catch (Exception e) {
            throw new RuntimeException("Could not store image file: " + e.getMessage(), e);
        }
    }

    @Override
    public Page<MovieDTO> findAll(Pageable pageable) {
        return movieRepository.findAll(pageable).map(movieMapper::toMovieDTO);
    }

    @Override
    public Page<MovieDTO> findAllFiltered(String title, String directorName, String genre, Integer year, Pageable pageable) {

        // Start with all movies
        Page<Movie> movies = movieRepository.findAll(pageable);

        // Apply filters dynamically
        if (title != null && !title.isEmpty()) {
            movies = movieRepository.findByTitleContainingIgnoreCase(title, pageable);
        }

        if (directorName != null && !directorName.isEmpty()) {
            movies = movieRepository.findByDirector_NameContainingIgnoreCase(directorName, pageable);
        }

        if (genre != null && !genre.isEmpty()) {
            movies = movieRepository.findByGenreContainingIgnoreCase(genre, pageable);
        }

        if (year != null) {
            movies = movieRepository.findByYear(year, pageable);
        }

        return movies.map(movieMapper::toMovieDTO);
    }

    @Override
    public MovieDTO findById(long id) {
        Movie movie =
                movieRepository
                        .findById(id)
                        .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + id));

        return movieMapper.toMovieDTO(movie);
    }

    @Override
    public Page<MovieDTO> findByTitle(String title, Pageable pageable) {
        return movieRepository
                .findByTitleContainingIgnoreCase(title, pageable)
                .map(movieMapper::toMovieDTO);
    }

    @Override
    public Page<MovieDTO> findByDirectorName(String directorName, Pageable pageable) {
        return movieRepository
                .findByDirector_NameContainingIgnoreCase(directorName, pageable)
                .map(movieMapper::toMovieDTO);
    }

    @Override
    public Page<MovieDTO> findByGenre(String genre, Pageable pageable) {
        return movieRepository
                .findByGenreContainingIgnoreCase(genre, pageable)
                .map(movieMapper::toMovieDTO);
    }

    @Override
    public Page<MovieDTO> findByYear(int year, Pageable pageable) {
        return movieRepository.findByYear(year, pageable).map(movieMapper::toMovieDTO);
    }

    @Override
    @Transactional
    public MovieDTO updateMovieById(long id, MovieDTO movieDTO, MultipartFile imageFile) {
        Movie existingMovie =
                movieRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Movie not found with id: " + id));

        Director director =
                directorRepository
                        .findById(movieDTO.getDirectorDTO().getId())
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Director not found: "
                                                        + movieDTO.getDirectorDTO()));

        String imagePath = existingMovie.getImagePath(); // Keep old image if no new one is uploaded

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String fileName =
                        System.currentTimeMillis()
                                + "_"
                                + Paths.get(Objects.requireNonNull(imageFile.getOriginalFilename())).getFileName();
                Path targetLocation = this.imageStorageLocation.resolve(fileName);
                Files.copy(
                        imageFile.getInputStream(),
                        targetLocation,
                        StandardCopyOption.REPLACE_EXISTING);
                imagePath = "/images/" + fileName;
            } catch (Exception e) {
                throw new RuntimeException("Could not store image file: " + e.getMessage(), e);
            }
        }

        Movie updatedMovie =
                Movie.builder()
                        .id(existingMovie.getId()) // preserve existing ID
                        .title(movieDTO.getTitle())
                        .genre(movieDTO.getGenre())
                        .year(movieDTO.getYear())
                        .director(director)
                        .description(movieDTO.getDescription())
                        .imagePath(imagePath)
                        .build();

        Movie saved = movieRepository.save(updatedMovie);
        return movieMapper.toMovieDTO(saved);
    }

    @Override
    @Transactional
    public void deleteMovieById(long id) {
        Movie movie =
                movieRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Movie not found with id: " + id));

        List<UserMovieList> userMovieLists = userMovieListRepository.findByMovie(movie);
        userMovieListRepository.deleteAll(userMovieLists);
        userMovieListRepository.flush();

        if (movie.getImagePath() != null) {
            try {
                // remove leading /images/ to get the file name
                String fileName = Paths.get(movie.getImagePath()).getFileName().toString();
                Path filePath = Paths.get("movie-images").resolve(fileName).toAbsolutePath();
                Files.deleteIfExists(filePath);
            } catch (Exception e) {

                System.err.println("Could not delete movie image: " + e.getMessage());
            }
        }

        movieRepository.delete(movie);
    }

    @Override
    @Transactional
    public void deleteMovieByTitle(String title) {
        Movie movie =
                movieRepository
                        .findByTitle(title)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Movie not found with title: " + title));

        List<UserMovieList> userMovieLists = userMovieListRepository.findByMovie(movie);
        userMovieListRepository.deleteAll(userMovieLists);
        userMovieListRepository.flush();

        movieRepository.delete(movie);
    }
}
