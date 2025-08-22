package com.example.finalproject.service.impl;

import com.example.finalproject.entity.Role;
import com.example.finalproject.entity.SystemRole;
import com.example.finalproject.repository.RoleRepository;
import com.example.finalproject.service.RoleService;
import java.util.Arrays;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

@Service
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;

    public RoleServiceImpl(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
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
