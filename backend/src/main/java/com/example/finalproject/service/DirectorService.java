package com.example.finalproject.service;

import com.example.finalproject.dto.DirectorDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface DirectorService {

    DirectorDTO createDirector(DirectorDTO directorDTO);

    DirectorDTO findById(long id);

    Page<DirectorDTO> findByName(String name, Pageable pageable);

    DirectorDTO updateDirectorById(long id, DirectorDTO directorDTO);

    void deleteDirectorById(long id);

    void deleteDirectorByName(String name);

    Page<DirectorDTO> findAll(Pageable pageable);

}
