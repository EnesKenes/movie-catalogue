package com.example.finalproject.entity;

import lombok.Getter;

@Getter
public enum SystemRole {

    USER("USER"),
    ADMIN("ADMIN");

    private final String value;

    SystemRole(String value) {
        this.value = value;
    }

    public static SystemRole fromString(String roleName) {
        for (SystemRole role : SystemRole.values()) {
            if (role.getValue().equalsIgnoreCase(roleName)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Invalid role name: " + roleName);
    }

}
