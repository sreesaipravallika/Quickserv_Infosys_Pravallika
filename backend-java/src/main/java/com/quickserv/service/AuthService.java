package com.quickserv.service;

import com.quickserv.dto.*;
import com.quickserv.entity.User;
import com.quickserv.entity.Wallet;
import com.quickserv.repository.UserRepository;
import com.quickserv.repository.WalletRepository;
import com.quickserv.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setLocation(request.getLocation());
        user.setRole(User.UserRole.CUSTOMER);

        user = userRepository.save(user);

        // Create wallet for customer
        Wallet wallet = new Wallet();
        wallet.setUser(user);
        wallet.setBalance(0.0);
        wallet.setTotalCredited(0.0);
        wallet.setTotalDebited(0.0);
        walletRepository.save(wallet);

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return new AuthResponse(token, convertToDTO(user));
    }

    @Transactional
    public AuthResponse registerProvider(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setLocation(request.getLocation());
        user.setRole(User.UserRole.PROVIDER);
        user.setBusinessName(request.getBusinessName());
        user.setServiceCategory(request.getServiceCategory());
        user.setExperience(request.getExperience());
        user.setServiceCharge(request.getServiceCharge());
        user.setDescription(request.getDescription());
        user.setIsAvailable(true);

        user = userRepository.save(user);

        // Create wallet for provider
        Wallet wallet = new Wallet();
        wallet.setUser(user);
        wallet.setBalance(0.0);
        wallet.setTotalCredited(0.0);
        wallet.setTotalDebited(0.0);
        walletRepository.save(wallet);

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return new AuthResponse(token, convertToDTO(user));
    }

    @Transactional
    public AuthResponse registerAdmin(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setLocation(request.getLocation());
        user.setRole(User.UserRole.ADMIN);

        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return new AuthResponse(token, convertToDTO(user));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return new AuthResponse(token, convertToDTO(user));
    }

    public UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole().name());
        dto.setLocation(user.getLocation());
        dto.setBusinessName(user.getBusinessName());
        dto.setServiceCategory(user.getServiceCategory());
        dto.setExperience(user.getExperience());
        dto.setServiceCharge(user.getServiceCharge());
        dto.setIsAvailable(user.getIsAvailable());
        dto.setDescription(user.getDescription());
        dto.setProfileImage(user.getProfileImage());
        dto.setAverageRating(user.getAverageRating());
        dto.setTotalReviews(user.getTotalReviews());
        dto.setTotalBookings(user.getTotalBookings());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
