package com.college.lms.module.admin.controller;

import com.college.lms.common.exception.ResourceNotFoundException;
import com.college.lms.module.admin.dto.AdminDashboardResponse;
import com.college.lms.module.admin.dto.RecentUserDto;
import com.college.lms.module.admin.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final JdbcTemplate jdbcTemplate;

    public AdminController(AdminService adminService, JdbcTemplate jdbcTemplate) {
        this.adminService = adminService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        AdminDashboardResponse response = adminService.getAdminDashboard();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/users")
    public ResponseEntity<List<RecentUserDto>> getUsers() {
        List<RecentUserDto> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<Map<String, Object>> getUserDetails(@PathVariable Long userId) {
        List<Map<String, Object>> userRows = jdbcTemplate.queryForList(
                "SELECT id, email, first_name AS firstName, last_name AS lastName, phone_number AS phoneNumber, avatar_url AS avatarUrl, bio, is_active AS isActive FROM users WHERE id = ? AND is_deleted = FALSE",
                userId
        );
        if (userRows.isEmpty()) {
            throw new ResourceNotFoundException("User not found: " + userId);
        }

        Map<String, Object> result = new HashMap<>(userRows.get(0));
        result.put("fullName", result.get("firstName") + " " + result.get("lastName"));

        List<String> roles = jdbcTemplate.queryForList(
                "SELECT r.name FROM roles r JOIN user_roles ur ON r.id = ur.role_id WHERE ur.user_id = ?",
                String.class,
                userId
        );
        String primaryRole = roles.contains("ROLE_ADMIN")
                ? "ROLE_ADMIN"
                : roles.contains("ROLE_INSTRUCTOR")
                ? "ROLE_INSTRUCTOR"
                : roles.isEmpty() ? "ROLE_STUDENT" : roles.get(0);
        result.put("primaryRole", primaryRole);

        List<Map<String, Object>> studentRows = jdbcTemplate.queryForList(
                """
                SELECT sp.student_id_number AS studentIdNumber, sp.department_id AS departmentId,
                       sp.admission_year AS admissionYear, sp.current_semester AS currentSemester,
                       sp.cumulative_gpa AS cumulativeGpa, sp.academic_status AS academicStatus,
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
                SELECT ip.employee_code AS employeeCode, ip.department_id AS departmentId,
                       ip.designation, ip.qualification, ip.office_location AS officeLocation,
                       ip.office_hours AS officeHours, d.name AS departmentName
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

    @PutMapping("/users/{userId}")
    @Transactional
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> updateUserDetails(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> payload) {
        List<Map<String, Object>> existing = jdbcTemplate.queryForList(
                "SELECT id FROM users WHERE id = ? AND is_deleted = FALSE",
                userId
        );
        if (existing.isEmpty()) {
            throw new ResourceNotFoundException("User not found: " + userId);
        }

        String firstName = asTrimmedString(payload.get("firstName"));
        String lastName = asTrimmedString(payload.get("lastName"));
        String email = asTrimmedString(payload.get("email"));
        String phoneNumber = asTrimmedString(payload.get("phoneNumber"));
        String bio = asTrimmedString(payload.get("bio"));
        Boolean isActive = payload.get("isActive") instanceof Boolean ? (Boolean) payload.get("isActive") : null;

        if (firstName != null && !firstName.isEmpty()) {
            jdbcTemplate.update("UPDATE users SET first_name = ? WHERE id = ?", firstName, userId);
        }
        if (lastName != null && !lastName.isEmpty()) {
            jdbcTemplate.update("UPDATE users SET last_name = ? WHERE id = ?", lastName, userId);
        }
        if (email != null && !email.isEmpty()) {
            jdbcTemplate.update("UPDATE users SET email = ? WHERE id = ?", email, userId);
        }
        if (payload.containsKey("phoneNumber")) {
            jdbcTemplate.update("UPDATE users SET phone_number = ? WHERE id = ?", phoneNumber, userId);
        }
        if (payload.containsKey("bio")) {
            jdbcTemplate.update("UPDATE users SET bio = ? WHERE id = ?", bio, userId);
        }
        if (isActive != null) {
            jdbcTemplate.update("UPDATE users SET is_active = ? WHERE id = ?", isActive, userId);
        }

        if (payload.get("studentProfile") instanceof Map<?, ?> rawStudent) {
            Map<String, Object> sp = (Map<String, Object>) rawStudent;
            Integer deptId = sp.get("departmentId") instanceof Number ? ((Number) sp.get("departmentId")).intValue() : 1;
            String studentIdNumber = asTrimmedString(sp.get("studentIdNumber"));
            Integer admissionYear = sp.get("admissionYear") instanceof Number ? ((Number) sp.get("admissionYear")).intValue() : 2025;
            Integer currentSemester = sp.get("currentSemester") instanceof Number ? ((Number) sp.get("currentSemester")).intValue() : 1;
            BigDecimal gpa = sp.get("cumulativeGpa") != null && !sp.get("cumulativeGpa").toString().isBlank()
                    ? new BigDecimal(sp.get("cumulativeGpa").toString())
                    : BigDecimal.ZERO;
            String academicStatus = asTrimmedString(sp.get("academicStatus"));
            if (academicStatus == null || academicStatus.isEmpty()) academicStatus = "GOOD_STANDING";

            Integer spCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM student_profiles WHERE user_id = ?",
                    Integer.class,
                    userId
            );
            if (spCount != null && spCount > 0) {
                jdbcTemplate.update(
                        """
                        UPDATE student_profiles
                        SET student_id_number = COALESCE(NULLIF(?, ''), student_id_number),
                            department_id = ?,
                            admission_year = ?,
                            current_semester = ?,
                            cumulative_gpa = ?,
                            academic_status = ?
                        WHERE user_id = ?
                        """,
                        studentIdNumber != null ? studentIdNumber : "",
                        deptId,
                        admissionYear,
                        currentSemester,
                        gpa,
                        academicStatus,
                        userId
                );
            } else {
                String generatedId = (studentIdNumber != null && !studentIdNumber.isEmpty()) ? studentIdNumber : ("STU-" + userId);
                jdbcTemplate.update(
                        """
                        INSERT INTO student_profiles (user_id, student_id_number, department_id, admission_year, current_semester, cumulative_gpa, academic_status)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        userId, generatedId, deptId, admissionYear, currentSemester, gpa, academicStatus
                );
            }
        }

        if (payload.get("instructorProfile") instanceof Map<?, ?> rawInst) {
            Map<String, Object> ip = (Map<String, Object>) rawInst;
            Integer deptId = ip.get("departmentId") instanceof Number ? ((Number) ip.get("departmentId")).intValue() : 1;
            String employeeCode = asTrimmedString(ip.get("employeeCode"));
            String designation = asTrimmedString(ip.get("designation"));
            String qualification = asTrimmedString(ip.get("qualification"));
            String officeLocation = asTrimmedString(ip.get("officeLocation"));
            String officeHours = asTrimmedString(ip.get("officeHours"));

            Integer ipCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM instructor_profiles WHERE user_id = ?",
                    Integer.class,
                    userId
            );
            if (ipCount != null && ipCount > 0) {
                jdbcTemplate.update(
                        """
                        UPDATE instructor_profiles
                        SET employee_code = COALESCE(NULLIF(?, ''), employee_code),
                            department_id = ?,
                            designation = COALESCE(NULLIF(?, ''), designation),
                            qualification = COALESCE(NULLIF(?, ''), qualification),
                            office_location = ?,
                            office_hours = ?
                        WHERE user_id = ?
                        """,
                        employeeCode != null ? employeeCode : "",
                        deptId,
                        designation != null ? designation : "",
                        qualification != null ? qualification : "",
                        officeLocation,
                        officeHours,
                        userId
                );
            } else {
                String generatedCode = (employeeCode != null && !employeeCode.isEmpty()) ? employeeCode : ("FAC-" + userId);
                jdbcTemplate.update(
                        """
                        INSERT INTO instructor_profiles (user_id, employee_code, department_id, designation, qualification, office_location, office_hours)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        userId,
                        generatedCode,
                        deptId,
                        designation != null && !designation.isEmpty() ? designation : "Assistant Professor",
                        qualification != null && !qualification.isEmpty() ? qualification : "Ph.D.",
                        officeLocation,
                        officeHours
                );
            }
        }

        return getUserDetails(userId);
    }

    private String asTrimmedString(Object val) {
        return val != null ? val.toString().trim() : null;
    }
}
