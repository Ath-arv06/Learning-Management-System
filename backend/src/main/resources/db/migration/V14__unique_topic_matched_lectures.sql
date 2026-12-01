-- =============================================================================
-- Migration: V14__unique_topic_matched_lectures.sql
-- Description: Ensures every course has 100% unique, subject-matched YouTube
--              lectures with zero duplicate videos across courses.
--              CS105 retains the 12-lecture Java Placement playlist exclusively.
-- =============================================================================

-- 1. Remove lessons for all courses except CS105 so each gets its own unique lectures
DELETE l FROM lessons l
JOIN course_modules m ON l.module_id = m.id
JOIN courses c ON m.course_id = c.id
WHERE c.code <> 'CS105';

-- 2. CS101: Data Structures & Algorithms
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Data Structures & Algorithms Visual Crash Course', 'VIDEO',
       'Visual walkthrough of arrays, linked lists, stacks, queues, trees, and Big-O complexity.',
       'https://www.youtube.com/embed/RpLnQnurpLY', 45, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Graph Algorithms (BFS, DFS & Shortest Paths)', 'VIDEO',
       'Adjacency lists, breadth-first search, depth-first search, and connected components.',
       'https://www.youtube.com/embed/tWVWeAqZ0WU', 55, 1, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS101' AND m.sort_order = 2;

-- 3. CS202: Database Management Systems
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Database Design, ER Modeling & Normalization', 'VIDEO',
       'Relational schema planning, primary/foreign keys, and 1NF/2NF/3NF normalization.',
       'https://www.youtube.com/embed/ztHopE5Wnpc', 48, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS202' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Complete SQL (DDL, DML, Joins & Subqueries)', 'VIDEO',
       'Hands-on SQL querying, aggregations, joins, and schema constraints.',
       'https://www.youtube.com/embed/HXV3zeQKqGY', 52, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS202' AND m.sort_order = 1;

-- 4. CS204: Operating Systems
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Operating Systems Architecture & Kernel Concepts', 'VIDEO',
       'Processes, threads, memory management, virtual memory, and file systems.',
       'https://www.youtube.com/embed/yK1uBHPdp30', 44, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS204' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: CPU & Process Scheduling Algorithms', 'VIDEO',
       'Preemptive vs non-preemptive scheduling: FCFS, SJF, SRTF, and Round Robin.',
       'https://www.youtube.com/embed/zFnrUVqtiOY', 24, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS204' AND m.sort_order = 1;

-- 5. CS301: Computer Networks
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Computer Networking Fundamentals', 'VIDEO',
       'OSI model, LAN/WAN topologies, switching, routing, and DNS.',
       'https://www.youtube.com/embed/fQbBPa0ADvs', 40, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS301' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: TCP/IP Protocol Suite & Packet Delivery', 'VIDEO',
       'TCP three-way handshake, UDP vs TCP, IP addressing, and real-world packet flow.',
       'https://www.youtube.com/embed/TVr0RZ1-74g', 28, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS301' AND m.sort_order = 1;

-- 6. AI201: Introduction to Machine Learning
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Machine Learning Foundations & Supervised Models', 'VIDEO',
       'Classification, regression, decision trees, and model evaluation metrics.',
       'https://www.youtube.com/embed/i_LwzRVP7bg', 50, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'AI201' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Neural Networks & Deep Learning Intuition', 'VIDEO',
       'Perceptrons, layers, weights, biases, and activation functions.',
       'https://www.youtube.com/embed/aircAruvnKk', 19, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'AI201' AND m.sort_order = 1;

-- 7. MA101: Mathematics for Computing
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Discrete Mathematics & Propositional Logic', 'VIDEO',
       'Sets, relations, functions, formal logic, and mathematical induction.',
       'https://www.youtube.com/embed/G9JxuWk7BDA', 46, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'MA101' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Linear Algebra & Vector Spaces', 'VIDEO',
       'Geometric intuition of vectors, linear combinations, and basis transformations.',
       'https://www.youtube.com/embed/fNk_zzaMoSs', 15, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'MA101' AND m.sort_order = 1;

-- 8. SE302: Software Engineering
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Software Development Life Cycle (SDLC)', 'VIDEO',
       'Requirements engineering, waterfall vs agile methodologies, testing, and maintenance.',
       'https://www.youtube.com/embed/Fi3_BjVzpqk', 25, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'SE302' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Software System Design & Architecture', 'VIDEO',
       'Scalability, APIs, caching, load balancing, and modular system design.',
       'https://www.youtube.com/embed/soTfFFIQQ8U', 55, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'SE302' AND m.sort_order = 1;

-- 9. CS304: Cloud Computing & Distributed Systems
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Docker & Containerization Fundamentals', 'VIDEO',
       'Images, containers, Dockerfiles, volumes, and multi-container orchestration.',
       'https://www.youtube.com/embed/3c-iBn73dDE', 50, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS304' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Microservices Architecture Explained', 'VIDEO',
       'Monoliths vs microservices, service boundaries, and distributed resilience.',
       'https://www.youtube.com/embed/CdBtNQZH8a4', 18, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'CS304' AND m.sort_order = 1;

-- 10. BUS102: Academic Leadership & Technology Management
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Agile Scrum & Technology Team Leadership', 'VIDEO',
       'Sprints, standups, retrospectives, and leading cross-functional engineering teams.',
       'https://www.youtube.com/embed/VFQtSqChlsk', 45, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'BUS102' AND m.sort_order = 1;

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Product Roadmapping & Strategic Prioritization', 'VIDEO',
       'Strategic technology roadmaps, stakeholder alignment, and resource allocation.',
       'https://www.youtube.com/embed/xpIPPRGf0oE', 30, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id WHERE c.code = 'BUS102' AND m.sort_order = 1;
