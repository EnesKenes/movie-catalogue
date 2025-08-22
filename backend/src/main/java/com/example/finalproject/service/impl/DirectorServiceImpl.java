package com.example.finalproject.service.impl;

import com.example.finalproject.dto.DirectorDTO;
import com.example.finalproject.entity.Director;
import com.example.finalproject.exception.ResourceNotFoundException;
import com.example.finalproject.mapper.DirectorMapper;
import com.example.finalproject.repository.DirectorRepository;
import com.example.finalproject.repository.MovieRepository;
import com.example.finalproject.repository.UserMovieListRepository;
import com.example.finalproject.service.DirectorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DirectorServiceImpl implements DirectorService {

    private final DirectorRepository directorRepository;
    private final DirectorMapper directorMapper;
    private final UserMovieListRepository userMovieListRepository;
    private final MovieRepository movieRepository;

    @Autowired
    public DirectorServiceImpl(
            DirectorRepository directorRepository,
            DirectorMapper directorMapper,
            UserMovieListRepository userMovieListRepository,
            MovieRepository movieRepository) {

        this.directorRepository = directorRepository;
        this.directorMapper = directorMapper;
        this.userMovieListRepository = userMovieListRepository;
        this.movieRepository = movieRepository;
    }

    @Override
    @Transactional
    public DirectorDTO createDirector(DirectorDTO directorDTO) {
        // Check if a director with the same name already exists
        if (directorRepository.existsByName(directorDTO.getName())) {
            throw new IllegalArgumentException(
                    "Director with name '" + directorDTO.getName() + "' already exists.");
        }

        Director director = directorMapper.toDirector(directorDTO);
        Director savedDirector = directorRepository.save(director);
        return directorMapper.toDirectorDTO(savedDirector);
    }

    @Override
    public Page<DirectorDTO> findAll(Pageable pageable) {
        return directorRepository.findAll(pageable).map(directorMapper::toDirectorDTO);
    }

    @Override
    public DirectorDTO findById(long id) {
        return directorRepository
                .findById(id)
                .map(directorMapper::toDirectorDTO)
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Director with id " + id + " not found!"));
    }

    @Override
    public Page<DirectorDTO> findByName(String name, Pageable pageable) {
        return directorRepository
                .findByNameContainingIgnoreCase(name, pageable)
                .map(directorMapper::toDirectorDTO);
    }

    @Override
    @Transactional
    public DirectorDTO updateDirectorById(long id, DirectorDTO directorDTO) {
        return directorRepository
                .findById(id)
                .map(
                        existingDirector -> {
                            existingDirector.setName(directorDTO.getName());
                            Director saved = directorRepository.save(existingDirector);
                            return directorMapper.toDirectorDTO(saved);
                        })
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Director with id " + id + " not found!"));
    }

    @Override
    @Transactional
    public void deleteDirectorById(long id) {
        Director director =
                directorRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Director not found with id: " + id));

        userMovieListRepository.deleteAllByDirector(director);
        directorRepository.delete(director);
    }
}
