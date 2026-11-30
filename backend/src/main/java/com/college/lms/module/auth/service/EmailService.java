package com.college.lms.module.auth.service;

import com.college.lms.common.exception.BadRequestException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    private final JavaMailSender mailSender;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${app.brevo.api-key:}")
    private String brevoApiKey;

    @Value("${app.brevo.sender-email:noreply@optout-lms.edu}")
    private String brevoSenderEmail;

    @Value("${app.brevo.sender-name:Opt-Out University LMS}")
    private String brevoSenderName;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender,
                        ObjectMapper objectMapper) {
        this.mailSender = mailSender;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public boolean isConfigured() {
        boolean hasBrevo = brevoApiKey != null && !brevoApiKey.isBlank();
        boolean hasSmtp = mailSender != null && mailUsername != null && !mailUsername.isBlank();
        return hasBrevo || hasSmtp;
    }

    public void sendOtpEmail(String toEmail, String otpCode) {
        if (!isConfigured()) {
            throw new IllegalStateException("Email service is not configured. Set BREVO_API_KEY or MAIL_USERNAME/MAIL_PASSWORD.");
        }

        String subject = "Opt-Out University LMS — Email Verification Code";
        String html = """
                <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
                  <h2 style="color: #0F1D42; margin-top: 0;">Verify Your Email Address</h2>
                  <p style="color: #475569; font-size: 14px;">
                    Use the 6-digit verification code below to complete your Opt-Out University LMS registration:
                  </p>
                  <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #2563EB;">%s</span>
                  </div>
                  <p style="color: #64748b; font-size: 12px;">
                    This code expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.
                  </p>
                </div>
                """.formatted(otpCode);

        if (brevoApiKey != null && !brevoApiKey.isBlank()) {
            sendViaBrevoApi(toEmail, subject, html);
        } else {
            sendViaSmtp(toEmail, subject, html);
        }
    }

    private void sendViaBrevoApi(String toEmail, String subject, String html) {
        try {
            Map<String, Object> payload = Map.of(
                    "sender", Map.of("name", brevoSenderName, "email", brevoSenderEmail),
                    "to", List.of(Map.of("email", toEmail)),
                    "subject", subject,
                    "htmlContent", html
            );
            String json = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(BREVO_API_URL))
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Brevo API error ({}): {}", response.statusCode(), response.body());
                throw new BadRequestException("Brevo email error (" + response.statusCode() + "): " + response.body());
            }
            log.info("Sent verification OTP email via Brevo API to {}", toEmail);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Failed to send OTP via Brevo API to {}: {}", toEmail, ex.getMessage());
            throw new BadRequestException("Unable to send verification email via Brevo: " + ex.getMessage());
        }
    }

    private void sendViaSmtp(String toEmail, String subject, String html) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(mailUsername);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Sent verification OTP email via SMTP to {}", toEmail);
        } catch (Exception ex) {
            log.error("Failed to send OTP email via SMTP to {}: {}", toEmail, ex.getMessage());
            throw new RuntimeException("Unable to send verification email. Please check SMTP configuration.", ex);
        }
    }
}
