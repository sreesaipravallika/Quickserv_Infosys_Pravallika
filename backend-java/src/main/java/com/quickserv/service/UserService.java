package com.quickserv.service;

import com.quickserv.dto.UserDTO;
import com.quickserv.entity.User;
import com.quickserv.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthService authService;

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return authService.convertToDTO(user);
    }

    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return authService.convertToDTO(user);
    }

    public List<UserDTO> getUsersByRole(String role) {
        User.UserRole userRole = User.UserRole.valueOf(role.toUpperCase());
        return userRepository.findByRole(userRole).stream()
                .map(authService::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getAllProviders(String category, String location, Boolean available) {
        return userRepository.findProviders(category, location, available).stream()
                .map(authService::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getProvidersByCategory(String category) {
        return userRepository.findProvidersByCategory(category).stream()
                .map(authService::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getProvidersByLocation(String location) {
        return userRepository.findProvidersByLocation(location).stream()
                .map(authService::convertToDTO)
                .collect(Collectors.toList());
    }

    public UserDTO updateProvider(Long id, UserDTO userDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        if (userDTO.getExperience() != null) {
            user.setExperience(userDTO.getExperience());
        }
        if (userDTO.getServiceCharge() != null) {
            user.setServiceCharge(userDTO.getServiceCharge());
        }
        if (userDTO.getIsAvailable() != null) {
            user.setIsAvailable(userDTO.getIsAvailable());
        }
        if (userDTO.getDescription() != null) {
            user.setDescription(userDTO.getDescription());
        }
        if (userDTO.getLocation() != null) {
            user.setLocation(userDTO.getLocation());
        }

        user = userRepository.save(user);
        return authService.convertToDTO(user);
    }

    public UserDTO toggleAvailability(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        user.setIsAvailable(!user.getIsAvailable());
        user = userRepository.save(user);
        return authService.convertToDTO(user);
    }

    public Long getUserCount(String role) {
        User.UserRole userRole = User.UserRole.valueOf(role.toUpperCase());
        return userRepository.countByRole(userRole);
    }
}
