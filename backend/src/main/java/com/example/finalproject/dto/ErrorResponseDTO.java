package com.example.finalproject.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ErrorResponseDTO {

    @Schema(description = "Error message", example = "Resource not found")
    private String message;

    @Schema(description = "Error code, different from Http response code", example = "2")
    private long errorCode;

}
