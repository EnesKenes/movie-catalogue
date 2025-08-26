package com.example.finalproject.mapper;

import com.example.finalproject.dto.RoleDTO;
import com.example.finalproject.entity.Role;
import org.mapstruct.Mapper;

// @Mapper(componentModel = "spring")
@Mapper(componentModel = "spring")
public interface RoleMapper {

    RoleDTO toDTO(Role role);

    Role toEntity(RoleDTO dto);
}
