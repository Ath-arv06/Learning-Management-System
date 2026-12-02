package com.college.lms.module.auth.service;

import com.college.lms.common.exception.BadRequestException;
import com.college.lms.module.user.entity.RoleName;
import com.college.lms.module.user.entity.User;
import com.college.lms.module.user.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.naming.NamingException;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.DirContext;
import javax.naming.directory.InitialDirContext;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Hashtable;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@Service
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$");
    private static final Pattern GMAIL_LOCAL_PATTERN = Pattern.compile("^[a-z0-9]+(\\.[a-z0-9]+)*$");

    private static final Set<String> DISPOSABLE_DOMAINS = Set.of(
            "mailinator.com", "tempmail.com", "temp-mail.org", "10minutemail.com",
            "guerrillamail.com", "yopmail.com", "throwawaymail.com", "fakeinbox.com",
            "trashmail.com", "getnada.com", "sharklasers.com", "dispostable.com",
            "maildrop.cc", "mintemail.com", "emailondeck.com", "mohmal.com",
            "example.com", "example.org", "test.com", "fake.com", "localhost"
    );

    private static final Set<String> GMAIL_TYPO_DOMAINS = Set.of(
            "gamil.com", "gmial.com", "gmai.com", "gmal.com", "gnail.com",
            "gmail.co", "gmail.con", "gmail.om", "gmaill.com"
    );

    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public OtpService(JdbcTemplate jdbcTemplate,
                      UserRepository userRepository,
                      EmailService emailService,
                      PasswordEncoder passwordEncoder) {
        this.jdbcTemplate = jdbcTemplate;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> sendRegistrationOtp(String rawEmail) {
        String email = validateGenuineEmail(rawEmail);

        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with this email already exists. Please sign in.");
        }

        if (!emailService.isConfigured()) {
            throw new BadRequestException("Email service is not configured yet on the server (MAIL_USERNAME / MAIL_PASSWORD missing).");
        }

        enforceOtpCooldown(email);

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

    public Map<String, Object> sendPasswordResetOtp(String rawEmail) {
        String email = validateGenuineEmail(rawEmail);

        User user = userRepository.findByEmail(email)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new BadRequestException("No student or faculty account found with this email."));

        boolean isStudentOrFaculty = user.getRoles().stream()
                .anyMatch(r -> r.getName() == RoleName.ROLE_STUDENT || r.getName() == RoleName.ROLE_INSTRUCTOR);
        if (!isStudentOrFaculty) {
            throw new BadRequestException("Password reset via email OTP is available for Student and Faculty accounts.");
        }

        if (!emailService.isConfigured()) {
            throw new BadRequestException("Email service is not configured yet on the server.");
        }

        enforceOtpCooldown(email);

        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        Timestamp expiresAt = Timestamp.from(Instant.now().plus(10, ChronoUnit.MINUTES));

        jdbcTemplate.update(
                "INSERT INTO email_otps (email, otp_code, expires_at, verified) VALUES (?, ?, ?, FALSE)",
                email, otp, expiresAt
        );

        emailService.sendOtpEmail(email, otp);

        return Map.of(
                "message", "A 6-digit password reset code has been sent to " + email,
                "email", email
        );
    }

    @Transactional
    public Map<String, Object> resetPasswordWithOtp(String rawEmail, String otpCode, String newPassword) {
        if (rawEmail == null || rawEmail.isBlank() || otpCode == null || otpCode.isBlank()) {
            throw new BadRequestException("Email and 6-digit reset code are required.");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new BadRequestException("New password must be at least 8 characters long.");
        }

        String email = rawEmail.toLowerCase().trim();
        String code = otpCode.trim();

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                """
                SELECT id FROM email_otps
                WHERE email = ? AND otp_code = ? AND verified = FALSE AND expires_at > CURRENT_TIMESTAMP
                ORDER BY id DESC LIMIT 1
                """,
                email, code
        );

        if (rows.isEmpty()) {
            throw new BadRequestException("Invalid or expired reset code. Please request a new code.");
        }

        User user = userRepository.findByEmail(email)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new BadRequestException("Account not found."));

        Long otpId = ((Number) rows.get(0).get("id")).longValue();
        jdbcTemplate.update("UPDATE email_otps SET verified = TRUE WHERE id = ?", otpId);

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return Map.of("message", "Password has been reset successfully. You can now log in.");
    }

    private String validateGenuineEmail(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new BadRequestException("Please provide a valid email address.");
        }
        String email = rawEmail.toLowerCase().trim();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new BadRequestException("Please enter a valid email address format (e.g. name@gmail.com).");
        }

        int atIdx = email.indexOf('@');
        String localPart = email.substring(0, atIdx);
        String domain = email.substring(atIdx + 1);

        if (GMAIL_TYPO_DOMAINS.contains(domain)) {
            throw new BadRequestException("Did you mean @gmail.com? Please check your email domain spelling.");
        }

        if (DISPOSABLE_DOMAINS.contains(domain)) {
            throw new BadRequestException("Disposable or temporary email addresses are not allowed. Please use a genuine email.");
        }

        if ("gmail.com".equals(domain) || "googlemail.com".equals(domain)) {
            String baseLocal = localPart.contains("+") ? localPart.substring(0, localPart.indexOf('+')) : localPart;
            if (baseLocal.length() < 6 || baseLocal.length() > 30 || !GMAIL_LOCAL_PATTERN.matcher(baseLocal).matches()) {
                throw new BadRequestException("Invalid Gmail address. Gmail usernames must be 6–30 characters using letters, numbers, or single dots.");
            }
        }

        if (!hasValidMxRecord(domain)) {
            throw new BadRequestException("This email domain cannot receive emails (no active mail server found). Please use a genuine email address.");
        }

        return email;
    }

    private boolean hasValidMxRecord(String domain) {
        if ("gmail.com".equals(domain) || "googlemail.com".equals(domain)
                || "outlook.com".equals(domain) || "yahoo.com".equals(domain)) {
            return true;
        }
        try {
            Hashtable<String, String> env = new Hashtable<>();
            env.put("java.naming.factory.initial", "com.sun.jndi.dns.DnsContextFactory");
            env.put("com.sun.jndi.dns.timeout.initial", "3000");
            env.put("com.sun.jndi.dns.timeout.retries", "1");
            DirContext ictx = new InitialDirContext(env);
            Attributes attrs = ictx.getAttributes(domain, new String[]{"MX"});
            Attribute mx = attrs.get("MX");
            return mx != null && mx.size() > 0;
        } catch (NamingException ex) {
            return false;
        }
    }

    private void enforceOtpCooldown(String email) {
        Timestamp cutoff = Timestamp.from(Instant.now().minus(60, ChronoUnit.SECONDS));
        Integer recentCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM email_otps WHERE email = ? AND created_at > ?",
                Integer.class, email, cutoff
        );
        if (recentCount != null && recentCount > 0) {
            throw new BadRequestException("A verification code was just sent. Please wait 60 seconds before requesting another.");
        }
    }
}
