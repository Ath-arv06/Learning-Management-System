-- =============================================================================
-- Migration: V12__replace_lectures_with_java_dsa_playlist.sql
-- Description: Replaces previous sample lectures with real lectures from the
--              Java & DSA Placement Course YouTube playlist
--              (PLfqMhTWNBTe3LtFWcvwpqTkUSlB32kJop).
-- =============================================================================

-- 1. Remove previous sample lectures and modules
DELETE FROM lessons;
DELETE FROM course_modules;

-- 2. Create Modules for CS105 (Object-Oriented Programming with Java)
INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT id, 'Module 1: Java Language Foundations & Control Flow', 'Introduction to Java, Variables, Input/Output, Conditionals, Loops, and Pattern Logic.', 1, TRUE
FROM courses WHERE code = 'CS105';

INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT id, 'Module 2: Functions, Complexity & Data Structures', 'Methods, Time & Space Complexity, 1D/2D Arrays, and Strings in Java.', 2, TRUE
FROM courses WHERE code = 'CS105';

-- 3. Also attach core DSA & Java modules to CS101 (Data Structures & Algorithms)
INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT id, 'Module 1: Core Java & Algorithmic Foundations', 'Java fundamentals, loops, methods, and asymptotic time/space complexity.', 1, TRUE
FROM courses WHERE code = 'CS101';

INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT id, 'Module 2: Arrays, 2D Matrices & Strings', 'Memory layout, traversal algorithms, 2D arrays, and String manipulation.', 2, TRUE
FROM courses WHERE code = 'CS101';

-- 4. Insert Real Playlist Lectures into CS105 Module 1 (Lectures 1-6)
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Introduction to Java Language', 'VIDEO',
       'How Java works (JDK, JRE, JVM), compilation vs interpretation, and writing your first Java program.',
       'https://www.youtube.com/embed/yRpLlJmRo2w', 22, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Variables, Data Types & Input/Output in Java', 'VIDEO',
       'Primitive data types, memory allocation, Scanner class for input, and formatted output.',
       'https://www.youtube.com/embed/LusTv0RlnSU', 36, 2, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 3: Conditional Statements (If-Else, Switch Break)', 'VIDEO',
       'Decision-making constructs in Java: if, else-if, nested conditions, and switch-case statements.',
       'https://www.youtube.com/embed/I5srDu75h_M', 28, 3, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 4: Loops in Java (For, While, Do-While)', 'VIDEO',
       'Iteration control structures, loop invariants, and solving summation & table problems.',
       'https://www.youtube.com/embed/0r1SfRoLuzU', 27, 4, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 5: 9 Best Pattern Questions in Java', 'VIDEO',
       'Mastering nested loops through classic rectangle, pyramid, Floyd triangle, and 0-1 triangle patterns.',
       'https://www.youtube.com/embed/GjHNGM7KN3w', 42, 5, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 6: Advanced Pattern Questions in Java', 'VIDEO',
       'Butterfly, solid rhombus, number pyramid, and palindromic pattern problems using nested loops.',
       'https://www.youtube.com/embed/Dr4PpNa7AYo', 38, 6, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 1;

-- 5. Insert Real Playlist Lectures into CS105 Module 2 (Lectures 7-12)
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 7: Functions & Methods in Java', 'VIDEO',
       'Method signatures, call stack frames, return types, and modular programming in Java.',
       'https://www.youtube.com/embed/qcSz4ef9UHA', 31, 1, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 8: Functions Practice Questions', 'VIDEO',
       'Problem-solving session: GCD, Fibonacci series, power calculation, and eligibility checks.',
       'https://www.youtube.com/embed/pFPZ83mgH00', 29, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 9: Basics of Time Complexity and Space Complexity', 'VIDEO',
       'Big-O, Omega, Theta notations, best/average/worst cases, and analyzing nested loops.',
       'https://www.youtube.com/embed/bQssdSrSGNE', 34, 3, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 10: Arrays Introduction in Java', 'VIDEO',
       '1D arrays, zero-based indexing, memory representation, and linear search problems.',
       'https://www.youtube.com/embed/NTHVTY6w2Co', 33, 4, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 11: 2D Arrays in Java', 'VIDEO',
       'Row-major matrix representation, 2D traversal, and searching in a 2D matrix.',
       'https://www.youtube.com/embed/18Zt5I4S45o', 26, 5, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 12: Strings in Java', 'VIDEO',
       'String immutability, concatenation, charAt, substring, compareTo, and string manipulation.',
       'https://www.youtube.com/embed/vCRD36bG8xQ', 30, 6, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS105' AND m.sort_order = 2;

-- 6. Populate CS101 Modules with the DSA & Complexity Lectures from the same playlist
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Introduction to Java & Program Execution', 'VIDEO',
       'Foundations of Java execution, JVM architecture, and problem-solving setup.',
       'https://www.youtube.com/embed/yRpLlJmRo2w', 22, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Basics of Time Complexity and Space Complexity', 'VIDEO',
       'Asymptotic analysis, Big-O notation, and space-time trade-offs for algorithms.',
       'https://www.youtube.com/embed/bQssdSrSGNE', 34, 2, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 3: Arrays Introduction & Linear Search', 'VIDEO',
       'Contiguous memory arrays, indexing, and linear search implementation.',
       'https://www.youtube.com/embed/NTHVTY6w2Co', 33, 1, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 4: 2D Arrays & Matrix Traversal', 'VIDEO',
       'Two-dimensional arrays, matrix input/output, and element search.',
       'https://www.youtube.com/embed/18Zt5I4S45o', 26, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 2;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 5: Strings & Immutability', 'VIDEO',
       'String handling, comparison, substrings, and character parsing.',
       'https://www.youtube.com/embed/vCRD36bG8xQ', 30, 3, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 2;
