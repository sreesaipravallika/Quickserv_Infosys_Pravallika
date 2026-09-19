package com.quickserv.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BookingRequest {
    @NotNull(message = "Provider ID is required")
    private Long providerId;

    @NotBlank(message = "Service type is required")
    private String serviceType;

    @NotBlank(message = "Location is required")
    private String location;

    @NotNull(message = "Service date is required")
    private LocalDate serviceDate;

    @NotBlank(message = "Time is required")
    private String time;

    private String description;
}
