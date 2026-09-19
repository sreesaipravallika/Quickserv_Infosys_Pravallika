package com.quickserv.service;

import com.quickserv.dto.BookingDTO;
import com.quickserv.dto.BookingRequest;
import com.quickserv.entity.Booking;
import com.quickserv.entity.User;
import com.quickserv.repository.BookingRepository;
import com.quickserv.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public BookingDTO createBooking(Long customerId, BookingRequest request) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        User provider = userRepository.findById(request.getProviderId())
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setProvider(provider);
        booking.setServiceType(request.getServiceType());
        booking.setLocation(request.getLocation());
        booking.setBookingDate(LocalDate.now());
        booking.setServiceDate(request.getServiceDate());
        booking.setTime(request.getTime());
        booking.setDescription(request.getDescription());
        booking.setStatus(Booking.BookingStatus.PENDING);
        booking.setServiceCharge(provider.getServiceCharge());
        booking.setPaymentStatus(Booking.PaymentStatus.UNPAID);

        booking = bookingRepository.save(booking);

        // Update provider's total bookings
        provider.setTotalBookings((provider.getTotalBookings() != null ? provider.getTotalBookings() : 0) + 1);
        userRepository.save(provider);

        // Create notification for provider
        notificationService.createNotification(
                provider.getId(),
                "New Booking Request",
                "You have a new booking request from " + customer.getName(),
                "BOOKING",
                booking.getId()
        );

        return convertToDTO(booking);
    }

    public List<BookingDTO> getCustomerBookings(Long customerId) {
        return bookingRepository.findCustomerBookingsOrderByDate(customerId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<BookingDTO> getProviderBookings(Long providerId) {
        return bookingRepository.findProviderBookingsOrderByDate(providerId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<BookingDTO> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public BookingDTO getBookingById(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        return convertToDTO(booking);
    }

    @Transactional
    public BookingDTO updateBookingStatus(Long bookingId, String status, String notes) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Booking.BookingStatus newStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
        booking.setStatus(newStatus);

        if (notes != null && !notes.isEmpty()) {
            booking.setProviderNotes(notes);
        }

        if (newStatus == Booking.BookingStatus.COMPLETED) {
            booking.setCompletedAt(LocalDateTime.now());
        } else if (newStatus == Booking.BookingStatus.CANCELLED) {
            booking.setCancelledAt(LocalDateTime.now());
        }

        booking = bookingRepository.save(booking);

        // Notify customer about status change
        String message = "Your booking status has been updated to: " + status;
        notificationService.createNotification(
                booking.getCustomer().getId(),
                "Booking Status Update",
                message,
                "BOOKING",
                booking.getId()
        );

        return convertToDTO(booking);
    }

    private BookingDTO convertToDTO(Booking booking) {
        BookingDTO dto = new BookingDTO();
        dto.setId(booking.getId());
        dto.setCustomerId(booking.getCustomer().getId());
        dto.setCustomerName(booking.getCustomer().getName());
        dto.setCustomerEmail(booking.getCustomer().getEmail());
        dto.setCustomerPhone(booking.getCustomer().getPhone());
        dto.setProviderId(booking.getProvider().getId());
        dto.setProviderName(booking.getProvider().getName());
        dto.setProviderBusinessName(booking.getProvider().getBusinessName());
        dto.setProviderPhone(booking.getProvider().getPhone());
        dto.setServiceType(booking.getServiceType());
        dto.setLocation(booking.getLocation());
        dto.setBookingDate(booking.getBookingDate());
        dto.setServiceDate(booking.getServiceDate());
        dto.setTime(booking.getTime());
        dto.setDescription(booking.getDescription());
        dto.setStatus(booking.getStatus().name());
        dto.setServiceCharge(booking.getServiceCharge());
        dto.setPaymentStatus(booking.getPaymentStatus().name());
        dto.setCancellationReason(booking.getCancellationReason());
        dto.setProviderNotes(booking.getProviderNotes());
        dto.setCreatedAt(booking.getCreatedAt());
        dto.setUpdatedAt(booking.getUpdatedAt());
        dto.setCompletedAt(booking.getCompletedAt());
        dto.setCancelledAt(booking.getCancelledAt());
        return dto;
    }
}
