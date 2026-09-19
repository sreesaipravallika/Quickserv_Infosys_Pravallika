package com.quickserv.service;

import com.quickserv.dto.ReviewDTO;
import com.quickserv.dto.ReviewRequest;
import com.quickserv.entity.Booking;
import com.quickserv.entity.Review;
import com.quickserv.entity.User;
import com.quickserv.repository.BookingRepository;
import com.quickserv.repository.ReviewRepository;
import com.quickserv.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public ReviewDTO createReview(Long customerId, ReviewRequest request) {
        // Check if review already exists for this booking
        if (reviewRepository.existsByBookingId(request.getBookingId())) {
            throw new RuntimeException("Review already exists for this booking");
        }

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        User provider = userRepository.findById(request.getProviderId())
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        // Verify that the booking belongs to this customer
        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("You can only review your own bookings");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setCustomer(customer);
        review.setProvider(provider);
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        review.setIsFlagged(false);

        review = reviewRepository.save(review);

        // Update provider's rating
        updateProviderRating(provider.getId());

        // Notify provider about new review
        notificationService.createNotification(
                provider.getId(),
                "New Review Received",
                customer.getName() + " rated you " + request.getRating() + " stars",
                "REVIEW",
                review.getId()
        );

        return convertToDTO(review);
    }

    public List<ReviewDTO> getProviderReviews(Long providerId) {
        return reviewRepository.findProviderReviewsOrderByDate(providerId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ReviewDTO> getCustomerReviews(Long customerId) {
        return reviewRepository.findByCustomerId(customerId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ReviewDTO> getAllReviews() {
        return reviewRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ReviewDTO> getFlaggedReviews() {
        return reviewRepository.findByIsFlagged(true).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReviewDTO updateReview(Long reviewId, ReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        review = reviewRepository.save(review);

        // Update provider's rating
        updateProviderRating(review.getProvider().getId());

        return convertToDTO(review);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        Long providerId = review.getProvider().getId();
        reviewRepository.delete(review);

        // Update provider's rating after deletion
        updateProviderRating(providerId);
    }

    @Transactional
    public ReviewDTO flagReview(Long reviewId, String reason) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        review.setIsFlagged(true);
        review.setFlagReason(reason);

        review = reviewRepository.save(review);
        return convertToDTO(review);
    }

    private void updateProviderRating(Long providerId) {
        Double avgRating = reviewRepository.getAverageRatingForProvider(providerId);
        Long reviewCount = reviewRepository.countReviewsByProvider(providerId);

        User provider = userRepository.findById(providerId)
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        provider.setAverageRating(avgRating != null ? avgRating : 0.0);
        provider.setTotalReviews(reviewCount != null ? reviewCount.intValue() : 0);
        userRepository.save(provider);
    }

    private ReviewDTO convertToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(review.getId());
        dto.setBookingId(review.getBooking().getId());
        dto.setCustomerId(review.getCustomer().getId());
        dto.setCustomerName(review.getCustomer().getName());
        dto.setProviderId(review.getProvider().getId());
        dto.setProviderName(review.getProvider().getName());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setIsFlagged(review.getIsFlagged());
        dto.setFlagReason(review.getFlagReason());
        dto.setCreatedAt(review.getCreatedAt());
        dto.setUpdatedAt(review.getUpdatedAt());
        return dto;
    }
}
