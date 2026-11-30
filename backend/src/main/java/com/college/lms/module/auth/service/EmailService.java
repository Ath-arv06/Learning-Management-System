package com.college.lms.module.auth.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean isConfigured() {
        return mailSender != null && mailUsername != null && !mailUsername.isBlank();
    }

    public void sendOtpEmail(String toEmail, String otpCode) {
        if (!isConfigured()) {
            throw new IllegalStateException("SMTP email service is not configured. Set MAIL_USERNAME and MAIL_PASSWORD environment variables.");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(mailUsername);
            helper.setTo(toEmail);
            helper.setSubject("Opt-Out University LMS — Email Verification Code");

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

            helper.setText(html, true);
            mailSender.send(message);
            log.info("Sent verification OTP email to {}", toEmail);
        } catch (Exception ex) {
            log.error("Failed to send OTP email to {}: {}", toEmail, ex.getMessage());
            throw new RuntimeException("Unable to send verification email. Please check SMTP configuration.", ex);
        }
    }
}
