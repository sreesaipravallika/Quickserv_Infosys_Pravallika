package com.quickserv.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class BookingDTO {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    
    private Long providerId;
    private String providerName;
    private String providerBusinessName;
    private String providerPhone;
    
    private String serviceType;
    private String location;
    private LocalDate bookingDate;
    private LocalDate serviceDate;
    private String time;
    private String description;
    private String status;
    private Double serviceCharge;
    private String paymentStatus;
    private String cancellationReason;
    private String providerNotes;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;
    private LocalDateTime cancelledAt;
}
