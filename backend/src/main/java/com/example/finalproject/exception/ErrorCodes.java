package com.example.finalproject.exception;

import lombok.Getter;

@Getter
public enum ErrorCodes {

    UNKNOWN_ERROR(1, "Unknown Error"),
    RESOURCE_NOT_FOUND(2, "Resource not found."),
    ILLEGAL_STATE(3, "Internal illegal state exception."),
    LOGIN_ERROR(4, "Invalid username or password");

    private final int value;
    private final String reasonPhrase;

    ErrorCodes(int value, String reasonPhrase) {
        this.value = value;
        this.reasonPhrase = reasonPhrase;
    }
}
