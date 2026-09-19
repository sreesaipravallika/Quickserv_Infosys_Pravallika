package com.quickserv.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PaymentDTO {
    private Long id;
    private Long userId;
    private Long bookingId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private Double amount;
    private String status;
    private String type;
    private String paymentMethod;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
}
