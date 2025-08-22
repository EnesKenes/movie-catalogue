package com.example.finalproject.exception;

import com.example.finalproject.dto.ErrorResponseDTO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponseDTO> handleResourceNotFound(
            HttpServletRequest request, ResourceNotFoundException e) {
        ErrorResponseDTO errorResponseDTO =
                ErrorResponseDTO.builder()
                        .errorCode(ErrorCodes.RESOURCE_NOT_FOUND.getValue())
                        .message(e.getMessage())
                        .build();

        return new ResponseEntity<>(errorResponseDTO, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponseDTO> handleIllegalState(
            HttpServletRequest request, IllegalStateException e) {
        ErrorResponseDTO errorResponseDTO =
                ErrorResponseDTO.builder()
                        .errorCode(ErrorCodes.ILLEGAL_STATE.getValue())
                        .message(e.getMessage())
                        .build();

        return new ResponseEntity<>(errorResponseDTO, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(LoginException.class)
    public ResponseEntity<ErrorResponseDTO> handleLoginException(
            HttpServletRequest request, LoginException e) {
        ErrorResponseDTO errorResponseDTO =
                ErrorResponseDTO.builder()
                        .errorCode(ErrorCodes.LOGIN_ERROR.getValue())
                        .message(e.getMessage())
                        .build();

        return new ResponseEntity<>(errorResponseDTO, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> handleGeneric(HttpServletRequest request, Exception e) {
        ErrorResponseDTO errorResponseDTO =
                ErrorResponseDTO.builder()
                        .errorCode(ErrorCodes.UNKNOWN_ERROR.getValue())
                        .message(e.getMessage())
                        .build();

        return new ResponseEntity<>(errorResponseDTO, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
