package com.example.finalproject.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@EqualsAndHashCode(callSuper = true)
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "movies")
public class Movie extends BaseEntity {

    @EqualsAndHashCode.Include
    private Long id;  // inherited

    @EqualsAndHashCode.Exclude
    @Column(nullable = false)
    private String title;

    @EqualsAndHashCode.Exclude
    private String genre;

    @EqualsAndHashCode.Exclude
    private int year;

    @EqualsAndHashCode.Exclude
    private String imagePath;

    @EqualsAndHashCode.Exclude
    private String description;

    @ManyToOne
    @EqualsAndHashCode.Exclude
    @JoinColumn(name = "director_id")
    private Director director;

}
