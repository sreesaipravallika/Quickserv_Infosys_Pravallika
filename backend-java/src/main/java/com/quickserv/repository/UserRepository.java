package com.quickserv.repository;

import com.quickserv.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    List<User> findByRole(User.UserRole role);
    
    // Provider specific queries
    @Query("SELECT u FROM User u WHERE u.role = 'PROVIDER' AND u.serviceCategory = :category")
    List<User> findProvidersByCategory(@Param("category") String category);
    
    @Query("SELECT u FROM User u WHERE u.role = 'PROVIDER' AND LOWER(u.location) LIKE LOWER(CONCAT('%', :location, '%'))")
    List<User> findProvidersByLocation(@Param("location") String location);
    
    @Query("SELECT u FROM User u WHERE u.role = 'PROVIDER' " +
           "AND (:category IS NULL OR u.serviceCategory = :category) " +
           "AND (:location IS NULL OR LOWER(u.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:available IS NULL OR u.isAvailable = :available)")
    List<User> findProviders(@Param("category") String category, 
                            @Param("location") String location, 
                            @Param("available") Boolean available);
    
    @Query("SELECT u FROM User u WHERE u.role = 'PROVIDER' AND u.isAvailable = true")
    List<User> findAvailableProviders();
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.role = :role")
    Long countByRole(@Param("role") User.UserRole role);
}
