package com.college.lms.common.servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.jdbc.core.JdbcTemplate;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.Instant;

/**
 * Explicit Jakarta HttpServlet implementation providing live system,
 * servlet container, and MySQL database connectivity diagnostics.
 * <p>
 * Mounted at {@code /api/v1/servlet/status} via {@link ServletRegistrationBean}
 * alongside Spring MVC's {@code DispatcherServlet} and {@code JwtAuthenticationFilter}.
 */
public class LmsDiagnosticServlet extends HttpServlet {

    private final JdbcTemplate jdbcTemplate;

    public LmsDiagnosticServlet(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");

        String dbStatus = "DOWN";
        Integer courseCount = 0;
        try {
            courseCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM courses", Integer.class);
            dbStatus = "CONNECTED";
        } catch (Exception ex) {
            dbStatus = "ERROR: " + ex.getMessage();
        }

        PrintWriter out = resp.getWriter();
        out.printf(
                "{\"servlet\":\"LmsDiagnosticServlet\",\"serverInfo\":\"%s\",\"databaseStatus\":\"%s\",\"publishedCourses\":%d,\"timestamp\":\"%s\"}",
                getServletContext().getServerInfo().replace("\"", "\\\""),
                dbStatus.replace("\"", "\\\""),
                courseCount != null ? courseCount : 0,
                Instant.now().toString()
        );
        out.flush();
    }
}
