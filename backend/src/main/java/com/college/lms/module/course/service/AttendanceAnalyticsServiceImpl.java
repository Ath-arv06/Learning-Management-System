package com.college.lms.module.course.service;

import com.college.lms.common.exception.ResourceNotFoundException;
import com.college.lms.module.course.dto.*;
import com.college.lms.module.course.entity.*;
import com.college.lms.module.course.repository.*;
import com.college.lms.module.user.entity.User;
import com.college.lms.module.user.repository.StudentProfileRepository;
import com.college.lms.module.user.repository.UserRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AttendanceAnalyticsServiceImpl implements AttendanceAnalyticsService {

    private final AttendanceSessionRepository sessionRepository;
    private final AttendanceRecordRepository recordRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final JdbcTemplate jdbcTemplate;

    public AttendanceAnalyticsServiceImpl(AttendanceSessionRepository sessionRepository,
                                          AttendanceRecordRepository recordRepository,
                                          CourseRepository courseRepository,
                                          CourseEnrollmentRepository enrollmentRepository,
                                          UserRepository userRepository,
                                          StudentProfileRepository profileRepository,
                                          JdbcTemplate jdbcTemplate) {
        this.sessionRepository = sessionRepository;
        this.recordRepository = recordRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceSessionDto> getSessionsForCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        Long enrolledCountObj = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM course_enrollments WHERE course_id = ?",
                Long.class,
                courseId
        );
        long enrolledCount = enrolledCountObj != null ? enrolledCountObj : 0L;

        return sessionRepository.findByCourseIdOrderBySessionDateDesc(courseId).stream().map(s -> {
            List<AttendanceRecord> records = recordRepository.findBySessionId(s.getId());
            long presentCount = records.stream()
                    .filter(r -> r.getStatus() == AttendanceStatus.PRESENT || r.getStatus() == AttendanceStatus.LATE)
                    .count();
            long totalInSession = !records.isEmpty() ? records.size() : enrolledCount;
            return new AttendanceSessionDto(
                    s.getId(),
                    course.getId(),
                    course.getCode(),
                    s.getSessionDate(),
                    s.getStartTime(),
                    s.getEndTime(),
                    s.getTopic(),
                    presentCount,
                    totalInSession
            );
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentAttendanceRecordDto> getSessionRoster(Long sessionId) {
        AttendanceSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        List<AttendanceRecord> records = recordRepository.findBySessionId(sessionId);
        if (records.isEmpty()) {
            // Provision initial roster from enrolled students
            List<CourseEnrollment> enrollments = enrollmentRepository.findAll();
            for (CourseEnrollment ce : enrollments) {
                AttendanceRecord r = new AttendanceRecord(session, ce.getStudent(), AttendanceStatus.PRESENT);
                recordRepository.save(r);
            }
            records = recordRepository.findBySessionId(sessionId);
        }

        return records.stream().map(r -> {
            User student = r.getStudent();
            String studentIdNo = profileRepository.findByUserId(student.getId())
                    .map(p -> p.getStudentIdNumber())
                    .orElse("STU-" + student.getId());
            return new StudentAttendanceRecordDto(
                    student.getId(),
                    student.getFirstName() + " " + student.getLastName(),
                    studentIdNo,
                    r.getStatus().name(),
                    r.getRemarks()
            );
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void updateAttendanceRecord(Long sessionId, Long studentId, String statusStr, String remarks) {
        AttendanceSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found: " + sessionId));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        AttendanceStatus status;
        try {
            status = AttendanceStatus.valueOf(statusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            status = AttendanceStatus.PRESENT;
        }

        AttendanceRecord record = recordRepository.findBySessionIdAndStudentId(sessionId, studentId)
                .orElseGet(() -> new AttendanceRecord(session, student, AttendanceStatus.PRESENT));

        record.setStatus(status);
        record.setRemarks(remarks);
        recordRepository.save(record);
    }

    @Override
    @Transactional(readOnly = true)
    public CourseAnalyticsDto getCourseAnalytics(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        List<Map<String, Object>> enrolledRows = jdbcTemplate.queryForList(
                "SELECT student_id, final_grade_percentage FROM course_enrollments WHERE course_id = ?",
                courseId
        );
        int totalEnrolled = enrolledRows.size();

        // Real cohort attendance rate for this course
        Map<String, Object> attSummary = jdbcTemplate.queryForMap("""
                SELECT COUNT(*) AS totalRecords,
                       COALESCE(SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END), 0) AS presentRecords
                FROM attendance_records ar
                JOIN attendance_sessions s ON ar.session_id = s.id
                WHERE s.course_id = ?
                """, courseId);
        long totalAttRecords = ((Number) attSummary.get("totalRecords")).longValue();
        long presentAttRecords = ((Number) attSummary.get("presentRecords")).longValue();
        double avgAttendance = totalAttRecords > 0
                ? Math.round((presentAttRecords * 1000.0) / totalAttRecords) / 10.0
                : 0.0;

        int bucketA = 0;
        int bucketB = 0;
        int bucketC = 0;
        int bucketDF = 0;
        int atRiskCount = 0;
        List<Double> studentScores = new ArrayList<>();

        for (Map<String, Object> row : enrolledRows) {
            Long studentId = ((Number) row.get("student_id")).longValue();

            // Per-student attendance in this course
            Map<String, Object> stuAtt = jdbcTemplate.queryForMap("""
                    SELECT COUNT(*) AS totalRecs,
                           COALESCE(SUM(CASE WHEN ar.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END), 0) AS presentRecs
                    FROM attendance_records ar
                    JOIN attendance_sessions s ON ar.session_id = s.id
                    WHERE s.course_id = ? AND ar.student_id = ?
                    """, courseId, studentId);
            long stuTotalAtt = ((Number) stuAtt.get("totalRecs")).longValue();
            long stuPresentAtt = ((Number) stuAtt.get("presentRecs")).longValue();
            Double stuAttRate = stuTotalAtt > 0 ? (stuPresentAtt * 100.0) / stuTotalAtt : null;

            // Per-student score: prefer final_grade_percentage, else average of graded assignments & quizzes
            Double score = row.get("final_grade_percentage") != null
                    ? ((Number) row.get("final_grade_percentage")).doubleValue()
                    : null;

            if (score == null) {
                List<Double> componentScores = new ArrayList<>();
                Double avgAssign = jdbcTemplate.queryForObject("""
                        SELECT AVG((s.score * 100.0) / NULLIF(a.max_score, 0))
                        FROM assignment_submissions s
                        JOIN assignments a ON s.assignment_id = a.id
                        WHERE a.course_id = ? AND s.student_id = ? AND s.score IS NOT NULL
                        """, Double.class, courseId, studentId);
                if (avgAssign != null) {
                    componentScores.add(avgAssign);
                }

                Double avgQuiz = jdbcTemplate.queryForObject("""
                        SELECT AVG((qa.score * 100.0) / NULLIF(q.max_score, 0))
                        FROM student_quiz_attempts qa
                        JOIN quizzes q ON qa.quiz_id = q.id
                        WHERE q.course_id = ? AND qa.student_id = ? AND qa.score IS NOT NULL
                        """, Double.class, courseId, studentId);
                if (avgQuiz != null) {
                    componentScores.add(avgQuiz);
                }

                if (!componentScores.isEmpty()) {
                    score = componentScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
                }
            }

            if (score != null) {
                studentScores.add(score);
                if (score >= 90.0) bucketA++;
                else if (score >= 80.0) bucketB++;
                else if (score >= 70.0) bucketC++;
                else bucketDF++;
            }

            boolean lowAttendance = stuAttRate != null && stuAttRate < 75.0;
            boolean lowGrade = score != null && score < 70.0;
            if (lowAttendance || lowGrade) {
                atRiskCount++;
            }
        }

        double avgGrade = !studentScores.isEmpty()
                ? Math.round((studentScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0)) * 10.0) / 10.0
                : 0.0;

        CourseAnalyticsDto dto = new CourseAnalyticsDto();
        dto.setCourseId(course.getId());
        dto.setCourseCode(course.getCode());
        dto.setCourseTitle(course.getTitle());
        dto.setAverageAttendanceRate(avgAttendance);
        dto.setAverageGradePercentage(avgGrade);
        dto.setTotalEnrolledStudents(totalEnrolled);
        dto.setAtRiskStudentsCount(atRiskCount);

        dto.setGradeDistribution(List.of(
                new GpaDistributionBucketDto("A (90-100%)", bucketA),
                new GpaDistributionBucketDto("B (80-89%)", bucketB),
                new GpaDistributionBucketDto("C (70-79%)", bucketC),
                new GpaDistributionBucketDto("D/F (< 70%)", bucketDF)
        ));

        return dto;
    }
}
