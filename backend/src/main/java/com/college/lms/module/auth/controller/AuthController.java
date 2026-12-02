package com.college.lms.module.auth.controller;

import com.college.lms.common.security.UserPrincipal;
import com.college.lms.module.auth.dto.*;
import com.college.lms.module.auth.service.AuthService;
import com.college.lms.module.auth.service.OtpService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Endpoints for user registration, login, OTP verification, token rotation, and sessions")
public class AuthController {

    private final AuthService authService;
    private final OtpService otpService;

    public AuthController(AuthService authService, OtpService otpService) {
        this.authService = authService;
        this.otpService = otpService;
    }

    @PostMapping("/send-otp")
    @Operation(summary = "Send 6-digit email verification OTP", description = "Sends an OTP code to the user's real email address")
    public ResponseEntity<Map<String, Object>> sendOtp(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(otpService.sendRegistrationOtp(body.get("email")));
    }

    @PostMapping("/verify-otp")
    @Operation(summary = "Verify 6-digit email OTP", description = "Validates the OTP code sent to the user's email")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(otpService.verifyOtp(body.get("email"), body.get("otp")));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Send password reset OTP", description = "Sends a 6-digit OTP to a student or faculty member's email")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(otpService.sendPasswordResetOtp(body.get("email")));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password with OTP", description = "Verifies OTP and updates the user's password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(otpService.resetPasswordWithOtp(
                body.get("email"),
                body.get("otp"),
                body.get("newPassword")
        ));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new student or instructor", description = "Creates credentials, assigns role, and provisions profile")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    @Operation(summary = "Login with email and password", description = "Authenticates user and delivers HttpOnly session cookies")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        AuthResponse authResponse = authService.login(request, response);
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/google")
    @Operation(summary = "Authenticate with Google Sign-In", description = "Exchanges Google credentials and delivers HttpOnly cookies")
    public ResponseEntity<AuthResponse> loginGoogle(@Valid @RequestBody GoogleLoginRequest request, HttpServletResponse response) {
        AuthResponse authResponse = authService.loginGoogle(request, response);
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token", description = "Reads refresh_token cookie and issues new access_token cookie")
    public ResponseEntity<AuthResponse> refresh(HttpServletRequest request, HttpServletResponse response) {
        AuthResponse authResponse = authService.refreshToken(request, response);
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/logout")
    @Operation(summary = "Sign out user", description = "Clears HttpOnly session cookies and invalidates security context")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        authService.logout(response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile", description = "Returns active user identity and roles from session")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UserDto userDto = authService.getCurrentUser(principal);
        return ResponseEntity.ok(userDto);
    }
}
