package com.example.finalproject.service;

import com.example.finalproject.dto.RoleDTO;

import java.util.List;

public interface RoleService {

    List<RoleDTO> getAllRoles();

    void checkAndCreateRoles();
}
