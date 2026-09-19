package com.quickserv.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role;
    private String location;
    
    // Provider fields
    private String businessName;
    private String serviceCategory;
    private Integer experience;
    private Double serviceCharge;
    private Boolean isAvailable;
    private String description;
    private String profileImage;
    private Double averageRating;
    private Integer totalReviews;
    private Integer totalBookings;
    
    private LocalDateTime createdAt;
}
