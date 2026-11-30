package com.college.lms.common.config;

import com.college.lms.module.user.entity.AuthProvider;
import com.college.lms.module.user.entity.Role;
import com.college.lms.module.user.entity.RoleName;
import com.college.lms.module.user.entity.User;
import com.college.lms.module.user.repository.RoleRepository;
import com.college.lms.module.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;

/**
 * Ensures at least one institutional Administrator account exists on startup.
 * Credentials can be overridden via ADMIN_EMAIL and ADMIN_PASSWORD env vars.
 */
@Configuration
public class AdminBootstrapRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    @Value("${ADMIN_EMAIL:admin@optout.edu}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:Admin@2026!}")
    private String adminPassword;

    @Bean
    public CommandLineRunner seedDefaultAdmin(UserRepository userRepository,
                                              RoleRepository roleRepository,
                                              PasswordEncoder passwordEncoder) {
        return args -> {
            String email = adminEmail.toLowerCase().trim();
            if (userRepository.existsByEmail(email)) {
                return;
            }

            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN, "University Administrator")));

            User admin = new User();
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setFirstName("System");
            admin.setLastName("Administrator");
            admin.setAuthProvider(AuthProvider.LOCAL);
            admin.setEmailVerified(true);
            admin.setActive(true);
            admin.setRoles(Collections.singleton(adminRole));

            userRepository.save(admin);
            log.info("Provisioned default administrator account: {}", email);
        };
    }
}
