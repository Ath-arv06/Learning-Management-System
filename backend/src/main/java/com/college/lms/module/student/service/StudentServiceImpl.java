package com.college.lms.module.student.service;

import com.college.lms.common.exception.ResourceNotFoundException;
import com.college.lms.common.security.UserPrincipal;
import com.college.lms.module.user.entity.StudentProfile;
import com.college.lms.module.user.entity.User;
import com.college.lms.module.user.repository.StudentProfileRepository;
import com.college.lms.module.user.repository.UserRepository;
import com.college.lms.module.course.entity.*;
import com.college.lms.module.course.repository.AssignmentRepository;
import com.college.lms.module.course.repository.CourseEnrollmentRepository;
import com.college.lms.module.course.repository.CourseRepository;
import com.college.lms.module.course.repository.LessonRepository;
import com.college.lms.module.course.repository.StudentLessonProgressRepository;
import com.college.lms.module.student.dto.EnrolledCourseSummaryDto;
import com.college.lms.module.student.dto.StudentDashboardResponse;
import com.college.lms.module.student.dto.UpcomingAssignmentDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class StudentServiceImpl implements StudentService {

    private static final Logger log = LoggerFactory.getLogger(StudentServiceImpl.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final AssignmentRepository assignmentRepository;
    private final LessonRepository lessonRepository;
    private final StudentLessonProgressRepository progressRepository;
    private final JdbcTemplate jdbcTemplate;

    public StudentServiceImpl(UserRepository userRepository,
                              StudentProfileRepository studentProfileRepository,
                              CourseRepository courseRepository,
                              CourseEnrollmentRepository enrollmentRepository,
                              AssignmentRepository assignmentRepository,
                              LessonRepository lessonRepository,
                              StudentLessonProgressRepository progressRepository,
                              JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public StudentDashboardResponse getStudentDashboard(UserPrincipal principal) {
        Long userId = principal.getId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        Optional<StudentProfile> profileOpt = studentProfileRepository.findByUserId(userId);

        StudentDashboardResponse resp = new StudentDashboardResponse();
        resp.setStudentName(user.getFirstName() + " " + user.getLastName());
        
        Double computedPct = jdbcTemplate.queryForObject("""
                SELECT AVG(scorePct) FROM (
                    SELECT ce.final_grade_percentage AS scorePct
                    FROM course_enrollments ce
                    WHERE ce.student_id = ? AND ce.final_grade_percentage IS NOT NULL
                    UNION ALL
                    SELECT (s.score * 100.0) / NULLIF(a.max_score, 0) AS scorePct
                    FROM assignment_submissions s
                    JOIN assignments a ON s.assignment_id = a.id
                    WHERE s.student_id = ? AND s.score IS NOT NULL
                    UNION ALL
                    SELECT qa.score_percentage AS scorePct
                    FROM student_quiz_attempts qa
                    WHERE qa.student_id = ? AND qa.score_percentage IS NOT NULL
                ) scores
                """, Double.class, userId, userId, userId);

        BigDecimal genuineGpa = computedPct != null
                ? BigDecimal.valueOf(Math.min(4.0, Math.max(0.0, (computedPct / 100.0) * 4.0)))
                        .setScale(2, RoundingMode.HALF_UP)
                : null;

        if (profileOpt.isPresent()) {
            StudentProfile profile = profileOpt.get();
            resp.setStudentIdNumber(profile.getStudentIdNumber());
            resp.setProgramName(profile.getDepartment() != null ? profile.getDepartment().getName() : "Computer Science");
            resp.setSemester(profile.getCurrentSemester());
            resp.setCumulativeGpa(genuineGpa);
        } else {
            resp.setStudentIdNumber("STU-" + user.getId());
            resp.setProgramName("Computer Science");
            resp.setSemester(1);
            resp.setCumulativeGpa(genuineGpa);
        }

        Map<String, Object> attSummary = jdbcTemplate.queryForMap("""
                SELECT COUNT(*) AS totalRecords,
                       COALESCE(SUM(CASE WHEN status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END), 0) AS presentRecords
                FROM attendance_records
                WHERE student_id = ?
                """, userId);
        long totalAtt = ((Number) attSummary.get("totalRecords")).longValue();
        long presentAtt = ((Number) attSummary.get("presentRecords")).longValue();
        BigDecimal attRate = totalAtt > 0
                ? BigDecimal.valueOf((presentAtt * 100.0) / totalAtt).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        resp.setOverallAttendanceRate(attRate);

        List<CourseEnrollment> enrollments = enrollmentRepository.findByStudentIdWithCourse(userId);
        
        // If a newly registered student has no enrollments yet, auto-enroll them in the first 4 seed courses
        if (enrollments.isEmpty()) {
            List<Course> seedCourses = courseRepository.findByStatusAndIsDeletedFalse(CourseStatus.PUBLISHED);
            for (Course c : seedCourses.stream().limit(4).collect(Collectors.toList())) {
                CourseEnrollment autoEnroll = new CourseEnrollment(c, user);
                autoEnroll.setProgressPercentage(BigDecimal.ZERO);
                enrollmentRepository.save(autoEnroll);
            }
            enrollments = enrollmentRepository.findByStudentIdWithCourse(userId);
        }

        List<EnrolledCourseSummaryDto> courseDtos = enrollments.stream().map(e -> {
            Course c = e.getCourse();
            String deptName = (c.getDepartment() != null) ? c.getDepartment().getName() : "General";
            BigDecimal actualProgress = calculateAndSyncProgress(e, userId);
            return new EnrolledCourseSummaryDto(
                    c.getId(),
                    c.getCode(),
                    c.getTitle(),
                    deptName,
                    c.getCredits(),
                    c.getCoverImageUrl(),
                    actualProgress,
                    e.getStatus().name(),
                    e.getFinalGradeLetter() != null ? e.getFinalGradeLetter() : "In Progress"
            );
        }).collect(Collectors.toList());

        resp.setEnrolledCourses(courseDtos);
        resp.setActiveCoursesCount((long) courseDtos.size());

        List<Long> enrolledCourseIds = enrollments.stream()
                .map(e -> e.getCourse().getId())
                .collect(Collectors.toList());

        List<UpcomingAssignmentDto> upcomingDeadlines;
        if (!enrolledCourseIds.isEmpty()) {
            upcomingDeadlines = assignmentRepository.findUpcomingAssignmentsForCourses(enrolledCourseIds, Instant.now())
                    .stream()
                    .map(a -> new UpcomingAssignmentDto(
                            a.getId(),
                            a.getCourse().getId(),
                            a.getCourse().getCode(),
                            a.getCourse().getTitle(),
                            a.getTitle(),
                            a.getDueDate(),
                            a.getMaxScore()
                    ))
                    .collect(Collectors.toList());
        } else {
            upcomingDeadlines = Collections.emptyList();
        }

        resp.setUpcomingDeadlines(upcomingDeadlines);
        resp.setUpcomingDeadlinesCount(upcomingDeadlines.size());

        return resp;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Course> getAvailableCourses() {
        return courseRepository.findByStatusAndIsDeletedFalse(CourseStatus.PUBLISHED);
    }

    @Override
    @Transactional
    public EnrolledCourseSummaryDto enrollCourse(UserPrincipal principal, Long courseId) {
        Long userId = principal.getId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        CourseEnrollment enrollment = enrollmentRepository.findByCourseIdAndStudentId(courseId, userId)
                .orElseGet(() -> {
                    CourseEnrollment newEnroll = new CourseEnrollment(course, user);
                    return enrollmentRepository.save(newEnroll);
                });

        BigDecimal actualProgress = calculateAndSyncProgress(enrollment, userId);
        String deptName = (course.getDepartment() != null) ? course.getDepartment().getName() : "General";
        return new EnrolledCourseSummaryDto(
                course.getId(),
                course.getCode(),
                course.getTitle(),
                deptName,
                course.getCredits(),
                course.getCoverImageUrl(),
                actualProgress,
                enrollment.getStatus().name(),
                enrollment.getFinalGradeLetter() != null ? enrollment.getFinalGradeLetter() : "In Progress"
        );
    }

    private BigDecimal calculateAndSyncProgress(CourseEnrollment enrollment, Long studentId) {
        Long courseId = enrollment.getCourse().getId();
        long totalLessons = lessonRepository.countPublishedLessonsByCourseId(courseId);
        long completedLessons = progressRepository.countCompletedLessonsByStudentAndCourse(studentId, courseId);
        BigDecimal actual = totalLessons > 0
                ? BigDecimal.valueOf(completedLessons * 100.0 / totalLessons).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        if (enrollment.getProgressPercentage() == null
                || enrollment.getProgressPercentage().compareTo(actual) != 0) {
            enrollment.setProgressPercentage(actual);
            enrollmentRepository.save(enrollment);
        }
        return actual;
    }
}
