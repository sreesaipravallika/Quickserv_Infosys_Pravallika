package com.quickserv.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReviewDTO {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private Long providerId;
    private String providerName;
    private Integer rating;
    private String comment;
    private Boolean isFlagged;
    private String flagReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
