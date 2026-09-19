package com.quickserv.controller;

import com.quickserv.dto.ApiResponse;
import com.quickserv.dto.UserDTO;
import com.quickserv.security.JwtUtil;
import com.quickserv.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class ProviderController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/providers")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getProviders(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Boolean available) {
        try {
            List<UserDTO> providers = userService.getAllProviders(category, location, available);
            return ResponseEntity.ok(ApiResponse.success("Providers retrieved", providers));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/provider/byCategory/{categoryId}")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getProvidersByCategory(@PathVariable String categoryId) {
        try {
            List<UserDTO> providers = userService.getProvidersByCategory(categoryId);
            return ResponseEntity.ok(ApiResponse.success("Providers retrieved by category", providers));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/provider/byLocation/{location}")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getProvidersByLocation(@PathVariable String location) {
        try {
            List<UserDTO> providers = userService.getProvidersByLocation(location);
            return ResponseEntity.ok(ApiResponse.success("Providers retrieved by location", providers));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/provider/{id}")
    public ResponseEntity<ApiResponse<UserDTO>> getProviderById(@PathVariable Long id) {
        try {
            UserDTO provider = userService.getUserById(id);
            return ResponseEntity.ok(ApiResponse.success("Provider details retrieved", provider));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/provider/{id}")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<UserDTO>> updateProvider(
            @PathVariable Long id,
            @RequestBody UserDTO userDTO) {
        try {
            UserDTO provider = userService.updateProvider(id, userDTO);
            return ResponseEntity.ok(ApiResponse.success("Provider updated successfully", provider));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/provider/availability")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<UserDTO>> toggleAvailability(
            @RequestHeader("Authorization") String token) {
        try {
            Long userId = jwtUtil.extractUserId(token.substring(7));
            UserDTO provider = userService.toggleAvailability(userId);
            return ResponseEntity.ok(ApiResponse.success("Availability updated", provider));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
