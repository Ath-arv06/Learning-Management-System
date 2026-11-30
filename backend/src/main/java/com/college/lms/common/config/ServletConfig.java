package com.college.lms.common.config;

import com.college.lms.common.servlet.LmsDiagnosticServlet;
import org.springframework.boot.web.servlet.ServletRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Registers custom Jakarta HttpServlet beans in the embedded Tomcat servlet container.
 */
@Configuration
public class ServletConfig {

    @Bean
    public ServletRegistrationBean<LmsDiagnosticServlet> lmsDiagnosticServletRegistration(JdbcTemplate jdbcTemplate) {
        ServletRegistrationBean<LmsDiagnosticServlet> registration =
                new ServletRegistrationBean<>(new LmsDiagnosticServlet(jdbcTemplate), "/api/v1/servlet/status");
        registration.setName("LmsDiagnosticServlet");
        registration.setLoadOnStartup(1);
        return registration;
    }
}
