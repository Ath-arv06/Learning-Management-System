package com.college.lms.module.course.repository;

import com.college.lms.module.course.entity.StudentLessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentLessonProgressRepository extends JpaRepository<StudentLessonProgress, Long> {
    Optional<StudentLessonProgress> findByStudentIdAndLessonId(Long studentId, Long lessonId);

    @Query("SELECT COUNT(p) FROM StudentLessonProgress p WHERE p.student.id = :studentId AND p.lesson.module.course.id = :courseId AND p.lesson.isPublished = true AND p.isCompleted = true")
    long countCompletedLessonsByStudentAndCourse(@Param("studentId") Long studentId, @Param("courseId") Long courseId);
}
