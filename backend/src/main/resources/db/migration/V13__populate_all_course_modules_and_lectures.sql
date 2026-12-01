-- =============================================================================
-- Migration: V13__populate_all_course_modules_and_lectures.sql
-- Description: Ensures every course in the catalog has structured modules and
--              real YouTube lecture embeds (no dead sample URLs).
-- =============================================================================

-- Ensure every course without a module gets Module 1
INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT c.id,
       CONCAT('Module 1: ', c.title, ' — Core Foundations'),
       CONCAT('Structured lectures and foundational concepts for ', c.code, ': ', c.title),
       1,
       TRUE
FROM courses c
WHERE c.is_deleted = FALSE
  AND NOT EXISTS (SELECT 1 FROM course_modules m WHERE m.course_id = c.id);

-- Ensure every Module 1 without lessons gets real lectures
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id,
       CONCAT('Lecture 1: ', c.title, ' Overview & Architecture'),
       'VIDEO',
       CONCAT('Core introduction, syllabus roadmap, and practical applications for ', c.code, '.'),
       CASE c.code
           WHEN 'CS202' THEN 'https://www.youtube.com/embed/6Iu45VZGQDk'
           WHEN 'AI201' THEN 'https://www.youtube.com/embed/i_LwzRVP7bg'
           WHEN 'CS204' THEN 'https://www.youtube.com/embed/vBURTt97EkA'
           WHEN 'CS301' THEN 'https://www.youtube.com/embed/IPvYjXCsTg8'
           ELSE 'https://www.youtube.com/embed/yRpLlJmRo2w'
       END,
       28, 1, TRUE, TRUE
FROM course_modules m
JOIN courses c ON m.course_id = c.id
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id,
       CONCAT('Lecture 2: ', c.title, ' Practical Walkthrough'),
       'VIDEO',
       CONCAT('Hands-on coding and problem solving for ', c.code, '.'),
       CASE c.code
           WHEN 'CS202' THEN 'https://www.youtube.com/embed/HXV3zeQKqGY'
           ELSE 'https://www.youtube.com/embed/bQssdSrSGNE'
       END,
       34, 2, FALSE, TRUE
FROM course_modules m
JOIN courses c ON m.course_id = c.id
WHERE (SELECT COUNT(*) FROM lessons l WHERE l.module_id = m.id) = 1;
