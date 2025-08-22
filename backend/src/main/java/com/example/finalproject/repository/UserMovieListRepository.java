package com.example.finalproject.repository;

import com.example.finalproject.entity.Director;
import com.example.finalproject.entity.ListType;
import com.example.finalproject.entity.Movie;
import com.example.finalproject.entity.UserMovieList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface UserMovieListRepository extends JpaRepository<UserMovieList, Long> {

    List<UserMovieList> findByUserIdAndListType(Long userId, ListType listType);

    Optional<UserMovieList> findByUserIdAndMovieIdAndListType(
            Long userId, Long movieId, ListType listType);

    @Modifying
    @Transactional
    @Query(
            "DELETE FROM UserMovieList uml WHERE uml.user.id = :userId AND uml.movie.id = :movieId"
                    + " AND uml.listType = :listType")
    void deleteByUserIdAndMovieIdAndListType(
            @Param("userId") Long userId,
            @Param("movieId") Long movieId,
            @Param("listType") ListType listType);

    Set<Long> findIdsByUserId(Long userId);

    List<UserMovieList> findByMovie(Movie movie);

    void deleteByMovie(Movie movie);

    @Modifying
    @Query(
            "DELETE FROM UserMovieList u WHERE u.movie IN (SELECT m FROM Movie m WHERE m.director ="
                    + " :director)")
    void deleteAllByDirector(@Param("director") Director director);
}
