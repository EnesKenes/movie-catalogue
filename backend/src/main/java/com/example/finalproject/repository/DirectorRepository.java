package com.example.finalproject.repository;

import com.example.finalproject.entity.Director;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface DirectorRepository extends JpaRepository<Director, Long> {

    Optional<Director> findByName(String name);

    void deleteByName(String name);

    List<Director> findByNameContainingIgnoreCase(String name);

    Page<Director> findByNameContainingIgnoreCase(String name, Pageable pageable);

    boolean existsByName(String name);

}
