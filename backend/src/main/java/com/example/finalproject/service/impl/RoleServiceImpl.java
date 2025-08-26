package com.example.finalproject.service.impl;

import com.example.finalproject.dto.RoleDTO;
import com.example.finalproject.entity.Role;
import com.example.finalproject.entity.SystemRole;
import com.example.finalproject.mapper.RoleMapper;
import com.example.finalproject.repository.RoleRepository;
import com.example.finalproject.service.RoleService;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

@Service
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final RoleMapper roleMapper;

    @Autowired
    public RoleServiceImpl(RoleRepository roleRepository, RoleMapper roleMapper) {
        this.roleRepository = roleRepository;
        this.roleMapper = roleMapper;
    }

    @Override
    public List<RoleDTO> getAllRoles() {
        List<Role> roles = roleRepository.findAll();
        return roles.stream()
                .map(roleMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void checkAndCreateRoles() {

        List<String> roleNames = Arrays.stream(SystemRole.values()).map(SystemRole::name).toList();

        if (CollectionUtils.isEmpty(roleNames)) {
            return;
        }

        roleNames.forEach(
                roleName -> {
                    roleRepository
                            .findByName(roleName)
                            .orElseGet(
                                    () -> {
                                        Role role = Role.builder().name(roleName).build();
                                        return roleRepository.save(role);
                                    });
                });
    }
}
