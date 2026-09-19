package com.quickserv.controller;

import com.quickserv.dto.ApiResponse;
import com.quickserv.dto.PaymentDTO;
import com.quickserv.dto.PaymentRequest;
import com.quickserv.dto.WalletDTO;
import com.quickserv.security.JwtUtil;
import com.quickserv.service.PaymentService;
import com.quickserv.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class WalletController {

    @Autowired
    private WalletService walletService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<WalletDTO>> getWallet(
            @RequestHeader("Authorization") String token) {
        try {
            Long userId = jwtUtil.extractUserId(token.substring(7));
            WalletDTO wallet = walletService.getUserWallet(userId);
            return ResponseEntity.ok(ApiResponse.success("Wallet details retrieved", wallet));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<PaymentDTO>> addMoney(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody PaymentRequest request) {
        try {
            Long userId = jwtUtil.extractUserId(token.substring(7));
            request.setType("WALLET_TOPUP");
            PaymentDTO payment = paymentService.createOrder(userId, request);
            return ResponseEntity.ok(ApiResponse.success("Wallet top-up initiated", payment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
