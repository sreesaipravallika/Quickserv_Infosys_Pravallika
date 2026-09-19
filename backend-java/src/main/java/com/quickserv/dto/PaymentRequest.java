package com.quickserv.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotNull(message = "Amount is required")
    private Double amount;
    
    private Long bookingId;
    private String type; // BOOKING or WALLET_TOPUP
}
