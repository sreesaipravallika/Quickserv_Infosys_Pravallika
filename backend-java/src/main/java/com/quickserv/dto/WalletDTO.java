package com.quickserv.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class WalletDTO {
    private Long id;
    private Long userId;
    private Double balance;
    private Double totalCredited;
    private Double totalDebited;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
