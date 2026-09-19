package com.quickserv.controller;

import com.quickserv.dto.ApiResponse;
import com.quickserv.dto.BookingDTO;
import com.quickserv.dto.BookingRequest;
import com.quickserv.security.JwtUtil;
import com.quickserv.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/booking/create")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<BookingDTO>> createBooking(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody BookingRequest request) {
        try {
            Long userId = jwtUtil.extractUserId(token.substring(7));
            BookingDTO booking = bookingService.createBooking(userId, request);
            return ResponseEntity.ok(ApiResponse.success("Booking created successfully", booking));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/bookings")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<BookingDTO>> createBookingAlt(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody BookingRequest request) {
        return createBooking(token, request);
    }

    @GetMapping("/booking/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingDTO>>> getCustomerBookings(@PathVariable Long customerId) {
        try {
            List<BookingDTO> bookings = bookingService.getCustomerBookings(customerId);
            return ResponseEntity.ok(ApiResponse.success("Customer bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/booking/provider/{providerId}")
    @PreAuthorize("hasRole('PROVIDER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingDTO>>> getProviderBookings(@PathVariable Long providerId) {
        try {
            List<BookingDTO> bookings = bookingService.getProviderBookings(providerId);
            return ResponseEntity.ok(ApiResponse.success("Provider bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingDTO>>> getAllBookings() {
        try {
            List<BookingDTO> bookings = bookingService.getAllBookings();
            return ResponseEntity.ok(ApiResponse.success("All bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/booking/status/{bookingId}")
    @PreAuthorize("hasRole('PROVIDER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingDTO>> updateBookingStatus(
            @PathVariable Long bookingId,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            String notes = request.get("notes");
            BookingDTO booking = bookingService.updateBookingStatus(bookingId, status, notes);
            return ResponseEntity.ok(ApiResponse.success("Booking status updated", booking));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
