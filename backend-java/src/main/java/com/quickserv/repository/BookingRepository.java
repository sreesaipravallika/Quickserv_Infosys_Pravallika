package com.quickserv.repository;

import com.quickserv.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    List<Booking> findByCustomerId(Long customerId);
    
    List<Booking> findByProviderId(Long providerId);
    
    List<Booking> findByStatus(Booking.BookingStatus status);
    
    List<Booking> findByCustomerIdAndStatus(Long customerId, Booking.BookingStatus status);
    
    List<Booking> findByProviderIdAndStatus(Long providerId, Booking.BookingStatus status);
    
    @Query("SELECT b FROM Booking b WHERE b.customer.id = :customerId ORDER BY b.createdAt DESC")
    List<Booking> findCustomerBookingsOrderByDate(@Param("customerId") Long customerId);
    
    @Query("SELECT b FROM Booking b WHERE b.provider.id = :providerId ORDER BY b.createdAt DESC")
    List<Booking> findProviderBookingsOrderByDate(@Param("providerId") Long providerId);
    
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = :status")
    Long countByStatus(@Param("status") Booking.BookingStatus status);
    
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.provider.id = :providerId AND b.status = 'COMPLETED'")
    Long countCompletedBookingsByProvider(@Param("providerId") Long providerId);
    
    @Query("SELECT b FROM Booking b WHERE b.paymentStatus = :paymentStatus")
    List<Booking> findByPaymentStatus(@Param("paymentStatus") Booking.PaymentStatus paymentStatus);
}
