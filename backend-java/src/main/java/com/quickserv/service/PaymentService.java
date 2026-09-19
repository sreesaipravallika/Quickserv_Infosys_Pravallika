package com.quickserv.service;

import com.quickserv.dto.PaymentDTO;
import com.quickserv.dto.PaymentRequest;
import com.quickserv.entity.Booking;
import com.quickserv.entity.Payment;
import com.quickserv.entity.User;
import com.quickserv.entity.Wallet;
import com.quickserv.repository.BookingRepository;
import com.quickserv.repository.PaymentRepository;
import com.quickserv.repository.UserRepository;
import com.quickserv.repository.WalletRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public PaymentDTO createOrder(Long userId, PaymentRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Payment payment = new Payment();
        payment.setUser(user);
        payment.setAmount(request.getAmount());
        payment.setStatus(Payment.PaymentStatus.PENDING);
        payment.setType(Payment.PaymentType.valueOf(request.getType().toUpperCase()));

        if (request.getBookingId() != null) {
            Booking booking = bookingRepository.findById(request.getBookingId())
                    .orElseThrow(() -> new RuntimeException("Booking not found"));
            payment.setBooking(booking);
            payment.setDescription("Payment for booking #" + request.getBookingId());
        } else {
            payment.setDescription("Wallet top-up");
        }

        // Simulate Razorpay order creation (in production, call Razorpay API)
        payment.setRazorpayOrderId("order_" + UUID.randomUUID().toString().substring(0, 8));

        payment = paymentRepository.save(payment);
        return convertToDTO(payment);
    }

    @Transactional
    public PaymentDTO verifyPayment(String orderId, String paymentId, String signature) {
        Payment payment = paymentRepository.findByRazorpayOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        // In production, verify signature with Razorpay
        payment.setRazorpayPaymentId(paymentId);
        payment.setRazorpaySignature(signature);
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());

        // Update booking payment status if applicable
        if (payment.getBooking() != null) {
            Booking booking = payment.getBooking();
            booking.setPaymentStatus(Booking.PaymentStatus.PAID);
            bookingRepository.save(booking);

            // Notify customer
            notificationService.createNotification(
                    payment.getUser().getId(),
                    "Payment Successful",
                    "Your payment of ₹" + payment.getAmount() + " has been completed",
                    "PAYMENT",
                    payment.getId()
            );
        }

        // Update wallet for top-up payments
        if (payment.getType() == Payment.PaymentType.WALLET_TOPUP) {
            Wallet wallet = walletRepository.findByUserId(payment.getUser().getId())
                    .orElseThrow(() -> new RuntimeException("Wallet not found"));

            wallet.setBalance(wallet.getBalance() + payment.getAmount());
            wallet.setTotalCredited(wallet.getTotalCredited() + payment.getAmount());
            walletRepository.save(wallet);

            // Notify user
            notificationService.createNotification(
                    payment.getUser().getId(),
                    "Wallet Recharged",
                    "₹" + payment.getAmount() + " added to your wallet",
                    "PAYMENT",
                    payment.getId()
            );
        }

        payment = paymentRepository.save(payment);
        return convertToDTO(payment);
    }

    public List<PaymentDTO> getUserPayments(Long userId) {
        return paymentRepository.findUserPaymentsOrderByDate(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<PaymentDTO> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private PaymentDTO convertToDTO(Payment payment) {
        PaymentDTO dto = new PaymentDTO();
        dto.setId(payment.getId());
        dto.setUserId(payment.getUser().getId());
        dto.setBookingId(payment.getBooking() != null ? payment.getBooking().getId() : null);
        dto.setRazorpayOrderId(payment.getRazorpayOrderId());
        dto.setRazorpayPaymentId(payment.getRazorpayPaymentId());
        dto.setAmount(payment.getAmount());
        dto.setStatus(payment.getStatus().name());
        dto.setType(payment.getType().name());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setDescription(payment.getDescription());
        dto.setCreatedAt(payment.getCreatedAt());
        dto.setPaidAt(payment.getPaidAt());
        return dto;
    }
}
