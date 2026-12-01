-- =============================================================================
-- Migration: V15__department_courses_and_youtube_lectures.sql
-- Description: Populates every academic department (AI_DS, IT, ECE, MECH, BUS,
--              CIVIL, EEE) with courses, structured modules, and unique
--              subject-matched YouTube video lectures. Safe & idempotent.
-- =============================================================================

-- 1. Add courses across all Academic Departments
INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'AI302', 'Deep Learning & Neural Networks',
       'Backpropagation, convolutional networks, PyTorch architectures, and modern deep learning.',
       d.id, 4, 60, 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'AI_DS';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'AI305', 'Data Science & Statistical Modeling',
       'Python data analysis with NumPy/Pandas, descriptive statistics, variance, and visualization.',
       d.id, 3, 65, 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'AI_DS';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'IT204', 'Cybersecurity & Network Defense',
       'Ethical hacking fundamentals, OWASP Top 10 vulnerabilities, and defensive security practices.',
       d.id, 4, 55, 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'IT';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'IT305', 'Full-Stack Web Engineering',
       'Modern React component architecture, state management, and RESTful API integration.',
       d.id, 4, 70, 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'IT';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'EC201', 'Digital Logic & Microprocessors',
       'Boolean logic gates, combinational/sequential design, and 8085 microprocessor architecture.',
       d.id, 4, 60, 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'ECE';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'EC302', 'Signals, Systems & Embedded Design',
       'Continuous/discrete signals, system analysis, and microcontroller programming in embedded C.',
       d.id, 4, 55, 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'ECE';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'ME201', 'Engineering Thermodynamics',
       'Zeroth, First, Second, and Third laws of thermodynamics, entropy, and Carnot cycles.',
       d.id, 4, 65, 'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'MECH';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'ME304', 'Robotics & Control Systems',
       'PID feedback control, manipulator kinematics, and autonomous mechatronic systems.',
       d.id, 3, 50, 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'MECH';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'BUS204', 'Financial Accounting & Corporate Finance',
       'Financial statements, balance sheets, cash flow modeling, NPV, and IRR capital budgeting.',
       d.id, 3, 75, 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'BUS';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'CE201', 'Structural Analysis & Mechanics of Materials',
       'Shear force and bending moment diagrams, beam equilibrium, and truss method of joints.',
       d.id, 4, 60, 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'CIVIL';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'CE302', 'Sustainable Urban Infrastructure & Surveying',
       'Concrete technology, construction materials, leveling, and engineering surveying.',
       d.id, 3, 55, 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'CIVIL';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'EE201', 'Electrical Circuits & Network Theory',
       'Kirchhoff voltage/current laws, nodal/mesh analysis, and Thevenin equivalent circuits.',
       d.id, 4, 60, 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'EEE';

INSERT IGNORE INTO courses (code, title, description, department_id, credits, capacity, cover_image_url, status)
SELECT 'EE302', 'Power Systems & Renewable Energy Grids',
       'Electric power generation, transmission, distribution, and smart grid technologies.',
       d.id, 3, 55, 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600&auto=format&fit=crop&q=80', 'PUBLISHED'
FROM departments d WHERE d.code = 'EEE';

-- 2. Create Module 1 for each newly added course
INSERT INTO course_modules (course_id, title, description, sort_order, is_published)
SELECT c.id,
       CONCAT('Module 1: ', c.title, ' — Video Lectures'),
       c.description,
       1,
       TRUE
FROM courses c
WHERE c.code IN ('AI302', 'AI305', 'IT204', 'IT305', 'EC201', 'EC302', 'ME201', 'ME304', 'BUS204', 'CE201', 'CE302', 'EE201', 'EE302')
  AND NOT EXISTS (SELECT 1 FROM course_modules m WHERE m.course_id = c.id AND m.sort_order = 1);

-- 3. Seed unique, subject-matched YouTube lectures for every new course

-- AI302: Deep Learning & Neural Networks
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: PyTorch for Deep Learning & Neural Networks', 'VIDEO',
       'Hands-on introduction to tensors, neural network layers, training loops, and PyTorch workflows.',
       'https://www.youtube.com/embed/V_xro1bcAuA', 60, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'AI302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Backpropagation Calculus & Gradient Flow', 'VIDEO',
       'Visualizing the chain rule, partial derivatives, and weight updates in multi-layer neural networks.',
       'https://www.youtube.com/embed/tIeHLnjs5U8', 11, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'AI302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- AI305: Data Science & Statistical Modeling
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Data Analysis with Python (NumPy, Pandas & Seaborn)', 'VIDEO',
       'Data cleaning, exploratory data analysis, DataFrames, and statistical plotting in Python.',
       'https://www.youtube.com/embed/r-uOLxNrNk8', 58, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'AI305' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Mean, Variance & Standard Deviation Explained', 'VIDEO',
       'Core statistical measures of central tendency, spread, and sample vs population variance.',
       'https://www.youtube.com/embed/SzZ6GpcfoQY', 18, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'AI305' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- IT204: Cybersecurity & Network Defense
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Ethical Hacking & Network Reconnaissance Fundamentals', 'VIDEO',
       'Penetration testing lifecycle, Linux security tooling, port scanning, and vulnerability assessment.',
       'https://www.youtube.com/embed/2eLJNBroFrg', 55, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'IT204' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: OWASP Top 10 Application Security Guide', 'VIDEO',
       'Mitigating broken access control, injection attacks, cryptographic failures, and insecure design.',
       'https://www.youtube.com/embed/Jzr0Jdnq_EI', 32, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'IT204' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- IT305: Full-Stack Web Engineering
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Modern React JS Components, Hooks & State', 'VIDEO',
       'Building reactive UIs with JSX, props, useState, useEffect, and reusable component patterns.',
       'https://www.youtube.com/embed/x4rFhThSX04', 52, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'IT305' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: REST APIs & Client-Server Integration', 'VIDEO',
       'HTTP methods, JSON payloads, status codes, authentication headers, and API consumption.',
       'https://www.youtube.com/embed/WXsD0ZgxjRw', 45, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'IT305' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- EC201: Digital Logic & Microprocessors
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Digital Electronics & Logic Gates', 'VIDEO',
       'Truth tables, AND/OR/NOT/NAND/NOR/XOR gates, and Boolean algebra foundations.',
       'https://www.youtube.com/embed/xDARFvArIpc', 22, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EC201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Introduction to 8085 Microprocessor Architecture', 'VIDEO',
       'ALU, accumulator, general-purpose registers, flags, address/data buses, and instruction cycles.',
       'https://www.youtube.com/embed/-Q99XiiKfXg', 28, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EC201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- EC302: Signals, Systems & Embedded Design
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Introduction to Signals and Systems', 'VIDEO',
       'Continuous-time vs discrete-time signals, linearity, time-invariance, and system classification.',
       'https://www.youtube.com/embed/s8rsR_TStaA', 20, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EC302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Embedded Systems & Microcontroller Programming in C', 'VIDEO',
       'GPIO registers, timers, interrupts, and embedded C interfacing for microcontrollers.',
       'https://www.youtube.com/embed/c7pi9-VQmLk', 50, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EC302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- ME201: Engineering Thermodynamics
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Zeroth, First, Second & Third Laws of Thermodynamics', 'VIDEO',
       'Thermal equilibrium, conservation of energy, entropy increase, and absolute zero principles.',
       'https://www.youtube.com/embed/FGWmzMAFTSY', 25, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'ME201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: The Carnot Cycle & Thermal Efficiency', 'VIDEO',
       'Isothermal and adiabatic processes, PV diagrams, heat engines, and Carnot efficiency derivations.',
       'https://www.youtube.com/embed/0wn0R9qWbiQ', 22, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'ME201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- ME304: Robotics & Control Systems
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: PID Control Theory & Feedback Loops', 'VIDEO',
       'Proportional, integral, and derivative control terms, overshoot, settling time, and tuning.',
       'https://www.youtube.com/embed/UR0hOmjaHp0', 18, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'ME304' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Robotics Forward & Inverse Kinematics', 'VIDEO',
       'Coordinate frames, transformation matrices, degrees of freedom, and robotic arm kinematics.',
       'https://www.youtube.com/embed/37jRKXxVac4', 42, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'ME304' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- BUS204: Financial Accounting & Corporate Finance
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Financial Accounting, Balance Sheets & Income Statements', 'VIDEO',
       'Double-entry bookkeeping, assets, liabilities, equity, revenue recognition, and cash flow statements.',
       'https://www.youtube.com/embed/eyXKvOrDoqw', 55, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'BUS204' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Net Present Value (NPV) & Internal Rate of Return (IRR)', 'VIDEO',
       'Time value of money, discount rates, capital budgeting decisions, and comparing NPV vs IRR.',
       'https://www.youtube.com/embed/Fw5-wccViOM', 24, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'BUS204' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- CE201: Structural Analysis & Mechanics of Materials
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Shear Force & Bending Moment Diagrams (SFD & BMD)', 'VIDEO',
       'Support reactions, point loads, uniformly distributed loads, and drawing SFD/BMD for beams.',
       'https://www.youtube.com/embed/nYHs94Zi_i8', 45, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'CE201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Truss Analysis Using the Method of Joints', 'VIDEO',
       'Static equilibrium equations, tension vs compression members, and zero-force member identification.',
       'https://www.youtube.com/embed/_rK02neOF18', 26, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'CE201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- CE302: Sustainable Urban Infrastructure & Surveying
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Concrete Technology & Construction Materials', 'VIDEO',
       'Cement hydration, aggregate grading, water-cement ratio, workability, and compressive strength testing.',
       'https://www.youtube.com/embed/50uZ8iRHYqI', 48, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'CE302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Engineering Surveying, Leveling & Geomatics', 'VIDEO',
       'Chain surveying, compass bearings, theodolite traversing, and elevation leveling techniques.',
       'https://www.youtube.com/embed/MZCq0cTT1xk', 50, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'CE302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- EE201: Electrical Circuits & Network Theory
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Kirchhoff Current Law (KCL) & Voltage Law (KVL)', 'VIDEO',
       'Conservation of charge and energy in electrical loops, sign conventions, and circuit solving.',
       'https://www.youtube.com/embed/uZADT4tuwQw', 30, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EE201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Thevenin Theorem & Equivalent Circuit Analysis', 'VIDEO',
       'Finding Vth and Rth to simplify complex linear resistive networks with solved examples.',
       'https://www.youtube.com/embed/-X7otqsma4Q', 24, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EE201' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);

-- EE302: Power Systems & Renewable Energy Grids
INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 1: Electric Power Generation, Transmission & Distribution', 'VIDEO',
       'Three-phase power generation, step-up/step-down substations, high-voltage transmission, and feeders.',
       'https://www.youtube.com/embed/I24iQSZRAvI', 40, 1, TRUE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EE302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 1);

INSERT INTO lessons (module_id, title, content_type, content_body, video_url, duration_minutes, sort_order, is_free_preview, is_published)
SELECT m.id, 'Lecture 2: Smart Grid Technology & Renewable Integration', 'VIDEO',
       'Bidirectional power flow, smart metering, grid stability, and integrating solar/wind generation.',
       'https://www.youtube.com/embed/ODvDsjb2ngY', 16, 2, FALSE, TRUE
FROM course_modules m JOIN courses c ON m.course_id = c.id
WHERE c.code = 'EE302' AND m.sort_order = 1
  AND NOT EXISTS (SELECT 1 FROM lessons l WHERE l.module_id = m.id AND l.sort_order = 2);
