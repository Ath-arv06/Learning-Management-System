package com.college.lms.module.auth.service;

import com.college.lms.common.exception.BadRequestException;
import com.college.lms.module.user.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public OtpService(JdbcTemplate jdbcTemplate, UserRepository userRepository, EmailService emailService) {
        this.jdbcTemplate = jdbcTemplate;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public Map<String, Object> sendRegistrationOtp(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank() || !rawEmail.contains("@")) {
            throw new BadRequestException("Please provide a valid email address.");
        }
        String email = rawEmail.toLowerCase().trim();

        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with this email already exists. Please sign in.");
        }

        if (!emailService.isConfigured()) {
            throw new BadRequestException("Email service is not configured yet on the server (MAIL_USERNAME / MAIL_PASSWORD missing).");
        }

        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        Timestamp expiresAt = Timestamp.from(Instant.now().plus(10, ChronoUnit.MINUTES));

        jdbcTemplate.update(
                "INSERT INTO email_otps (email, otp_code, expires_at, verified) VALUES (?, ?, ?, FALSE)",
                email, otp, expiresAt
        );

        emailService.sendOtpEmail(email, otp);

        return Map.of(
                "message", "A 6-digit verification code has been sent to " + email,
                "email", email
        );
    }

    public Map<String, Object> verifyOtp(String rawEmail, String otpCode) {
        if (rawEmail == null || otpCode == null || otpCode.isBlank()) {
            throw new BadRequestException("Email and verification code are required.");
        }
        String email = rawEmail.toLowerCase().trim();
        String code = otpCode.trim();

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                """
                SELECT id FROM email_otps
                WHERE email = ? AND otp_code = ? AND expires_at > CURRENT_TIMESTAMP
                ORDER BY id DESC LIMIT 1
                """,
                email, code
        );

        if (rows.isEmpty()) {
            throw new BadRequestException("Invalid or expired verification code. Please try again.");
        }

        Long id = ((Number) rows.get(0).get("id")).longValue();
        jdbcTemplate.update("UPDATE email_otps SET verified = TRUE WHERE id = ?", id);

        return Map.of("verified", true, "message", "Email verified successfully.");
    }

    public boolean isEmailVerified(String rawEmail) {
        if (rawEmail == null) return false;
        String email = rawEmail.toLowerCase().trim();
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM email_otps WHERE email = ? AND verified = TRUE AND expires_at > CURRENT_TIMESTAMP",
                Integer.class, email
        );
        return count != null && count > 0;
    }
}
