package com.quickserv.controller;

import com.quickserv.dto.ApiResponse;
import com.quickserv.dto.ReviewDTO;
import com.quickserv.dto.ReviewRequest;
import com.quickserv.security.JwtUtil;
import com.quickserv.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReviewDTO>> createReview(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody ReviewRequest request) {
        try {
            Long userId = jwtUtil.extractUserId(token.substring(7));
            ReviewDTO review = reviewService.createReview(userId, request);
            return ResponseEntity.ok(ApiResponse.success("Review created successfully", review));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/provider/{providerId}")
    public ResponseEntity<ApiResponse<List<ReviewDTO>>> getProviderReviews(@PathVariable Long providerId) {
        try {
            List<ReviewDTO> reviews = reviewService.getProviderReviews(providerId);
            return ResponseEntity.ok(ApiResponse.success("Provider reviews retrieved", reviews));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ReviewDTO>>> getCustomerReviews(@PathVariable Long customerId) {
        try {
            List<ReviewDTO> reviews = reviewService.getCustomerReviews(customerId);
            return ResponseEntity.ok(ApiResponse.success("Customer reviews retrieved", reviews));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ReviewDTO>>> getAllReviews() {
        try {
            List<ReviewDTO> reviews = reviewService.getAllReviews();
            return ResponseEntity.ok(ApiResponse.success("All reviews retrieved", reviews));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{reviewId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReviewDTO>> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request) {
        try {
            ReviewDTO review = reviewService.updateReview(reviewId, request);
            return ResponseEntity.ok(ApiResponse.success("Review updated successfully", review));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long reviewId) {
        try {
            reviewService.deleteReview(reviewId);
            return ResponseEntity.ok(ApiResponse.success("Review deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{reviewId}/flag")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ReviewDTO>> flagReview(
            @PathVariable Long reviewId,
            @RequestBody Map<String, String> request) {
        try {
            String reason = request.get("reason");
            ReviewDTO review = reviewService.flagReview(reviewId, reason);
            return ResponseEntity.ok(ApiResponse.success("Review flagged successfully", review));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/providers/{providerId}/rating")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProviderRating(@PathVariable Long providerId) {
        try {
            // This endpoint returns rating summary
            List<ReviewDTO> reviews = reviewService.getProviderReviews(providerId);
            double avgRating = reviews.stream()
                    .mapToInt(ReviewDTO::getRating)
                    .average()
                    .orElse(0.0);
            
            return ResponseEntity.ok(ApiResponse.success("Provider rating retrieved", 
                    Map.of("averageRating", avgRating, "totalReviews", reviews.size())));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
