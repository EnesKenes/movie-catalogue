package com.example.finalproject.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@MappedSuperclass
public abstract class BaseEntity implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    protected Long id;

    @Column
    @ToString.Exclude
    private LocalDateTime createTime;

    @Column
    @ToString.Exclude
    private LocalDateTime updateTime;

    @PrePersist
    public void prePersist() {
        setCreateTime(LocalDateTime.now());
    }

    @PreUpdate
    public void preUpdate() {
        setUpdateTime(LocalDateTime.now());
    }
}
