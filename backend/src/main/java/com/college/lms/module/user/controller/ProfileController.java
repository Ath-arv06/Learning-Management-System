package com.college.lms.module.user.controller;

import com.college.lms.common.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Provides profile retrieval and update endpoints for authenticated Students and Instructors,
 * including basic personal/academic details and gallery/camera avatar persistence.
 */
@RestController
@RequestMapping("/api/v1/profile")
@PreAuthorize("isAuthenticated()")
public class ProfileController {

    private final JdbcTemplate jdbcTemplate;

    public ProfileController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getMyProfile(@AuthenticationPrincipal UserPrincipal principal) {
        Long userId = principal.getId();

        Map<String, Object> userRow = jdbcTemplate.queryForMap(
                "SELECT id, uuid, email, first_name AS firstName, last_name AS lastName, phone_number AS phoneNumber, avatar_url AS avatarUrl, bio FROM users WHERE id = ?",
                userId
        );

        Map<String, Object> result = new HashMap<>(userRow);
        result.put("fullName", userRow.get("firstName") + " " + userRow.get("lastName"));

        List<String> roles = principal.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .toList();
        result.put("roles", roles);

        List<Map<String, Object>> studentRows = jdbcTemplate.queryForList(
                """
                SELECT sp.student_id_number AS studentIdNumber, sp.admission_year AS admissionYear,
                       sp.current_semester AS currentSemester, sp.cumulative_gpa AS cumulativeGpa,
                       d.name AS departmentName
                FROM student_profiles sp
                LEFT JOIN departments d ON sp.department_id = d.id
                WHERE sp.user_id = ?
                """,
                userId
        );
        if (!studentRows.isEmpty()) {
            result.put("studentProfile", studentRows.get(0));
        }

        List<Map<String, Object>> instructorRows = jdbcTemplate.queryForList(
                """
                SELECT ip.employee_code AS employeeCode, ip.designation, ip.qualification,
                       ip.office_location AS officeLocation, ip.office_hours AS officeHours,
                       d.name AS departmentName
                FROM instructor_profiles ip
                LEFT JOIN departments d ON ip.department_id = d.id
                WHERE ip.user_id = ?
                """,
                userId
        );
        if (!instructorRows.isEmpty()) {
            result.put("instructorProfile", instructorRows.get(0));
        }

        return ResponseEntity.ok(result);
    }

    @PutMapping("/me")
    public ResponseEntity<Map<String, Object>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, Object> body) {
        Long userId = principal.getId();

        String firstName = body.get("firstName") != null ? String.valueOf(body.get("firstName")).trim() : null;
        String lastName = body.get("lastName") != null ? String.valueOf(body.get("lastName")).trim() : null;
        String phoneNumber = body.get("phoneNumber") != null ? String.valueOf(body.get("phoneNumber")).trim() : null;
        String bio = body.get("bio") != null ? String.valueOf(body.get("bio")).trim() : null;
        String avatarUrl = body.containsKey("avatarUrl")
                ? (body.get("avatarUrl") != null ? String.valueOf(body.get("avatarUrl")) : null)
                : "__KEEP__";

        if (firstName != null && !firstName.isEmpty() && lastName != null && !lastName.isEmpty()) {
            if ("__KEEP__".equals(avatarUrl)) {
                jdbcTemplate.update(
                        "UPDATE users SET first_name = ?, last_name = ?, phone_number = ?, bio = ? WHERE id = ?",
                        firstName, lastName, phoneNumber, bio, userId
                );
            } else {
                jdbcTemplate.update(
                        "UPDATE users SET first_name = ?, last_name = ?, phone_number = ?, bio = ?, avatar_url = ? WHERE id = ?",
                        firstName, lastName, phoneNumber, bio, avatarUrl, userId
                );
            }
        } else if (!"__KEEP__".equals(avatarUrl)) {
            jdbcTemplate.update("UPDATE users SET avatar_url = ? WHERE id = ?", avatarUrl, userId);
        }

        // Update instructor-specific fields if present
        if (body.get("designation") != null || body.get("qualification") != null
                || body.get("officeLocation") != null || body.get("officeHours") != null) {
            jdbcTemplate.update(
                    """
                    UPDATE instructor_profiles
                    SET designation = COALESCE(?, designation),
                        qualification = COALESCE(?, qualification),
                        office_location = COALESCE(?, office_location),
                        office_hours = COALESCE(?, office_hours)
                    WHERE user_id = ?
                    """,
                    body.get("designation"),
                    body.get("qualification"),
                    body.get("officeLocation"),
                    body.get("officeHours"),
                    userId
            );
        }

        // Update student semester if present
        if (body.get("currentSemester") != null) {
            try {
                int sem = Integer.parseInt(String.valueOf(body.get("currentSemester")));
                jdbcTemplate.update("UPDATE student_profiles SET current_semester = ? WHERE user_id = ?", sem, userId);
            } catch (NumberFormatException ignored) {
            }
        }

        return getMyProfile(principal);
    }
}
