# 🎓 Opt-Out — University Learning Management System (LMS)

![Java](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4_LTS-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Railway](https://img.shields.io/badge/Live_on-Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)

A professional, secure, scalable, and responsive **University Learning Management System** built for modern colleges and higher education institutions across mobile, tablet, and desktop devices.

Designed with clean architecture, strict role separation, enterprise-grade security, Jakarta Servlet + Spring Boot 3.4 backend, MySQL 8.4 relational database with Flyway migrations (`V1`–`V15`), and server-orchestrated **Google Gemini AI** learning assistance.

🌐 **Live Cloud Deployment**: [https://optout.up.railway.app](https://optout.up.railway.app/)  


---

## 🌟 Portals & Capabilities

The system features three distinct, role-dedicated, mobile-responsive portals:

### 1. 👨‍🎓 Student Portal (`/student`)
- **Academic Dashboard**: Cumulative GPA, total credits earned, enrolled courses with live lesson-based progress bars, real-time attendance rate, and upcoming deadlines.
- **Classroom Player & Post-Video Quiz**: Streaming YouTube video lectures with full lecture descriptions, downloadable PDFs, lesson completion tracking, an interactive **In-Class AI Assistant** (video summarization + doubt solving), and a **5-question post-video check-in quiz**.
- **Assessments & Assignments**: Assignment submission (solution notes + repository links), timed quizzes with auto-grading, and rubric feedback.
- **Schedule, Grades & Profile**: Interactive weekly timetable, course-wise grade breakdown, and student profile editing with gallery or live camera photo upload.
- **Certificates & Discussions**: Cryptographically verified SHA-256 completion certificates and course discussion forums.

### 2. 👩‍🏫 Instructor Portal (`/instructor`)
- **Curriculum Studio**: Modular course structure (Modules, Lessons, Videos, PDF slides) and course announcement publisher.
- **Evaluation Queue**: Split-screen grading view with rubric scoring and written feedback.
- **Real-Time Attendance & Analytics**: Session attendance register (`PRESENT` / `LATE` / `ABSENT`), live grade distribution histograms, and automated at-risk student alerts.
- **AI Teaching Assistant**: Automated quiz question generator with pedagogical explanations.

### 3. 🛡️ Administrator Portal (`/admin`)
- **Institutional Governance**: 8 Academic Departments (`CSE`, `AI_DS`, `IT`, `ECE`, `MECH`, `BUS`, `CIVIL`, `EEE`) with department-mapped courses and unique YouTube lectures, academic terms (`FALL-2025`, `SPRING-2026`, `FALL-2026`), and institutional announcements.
- **Identity & Access Management**: User directory across Students, Instructors, and Administrators with role filters, search, and full **View & Update Details** modals for student and faculty profiles.
- **System Telemetry & Audit**: Live health status, Flyway schema migration history (`V1`–`V15`), and security audit logs.

---

## 🏗️ Project Structure

```text
Learning-Management-System/
├── backend/                          # Java 21 + Spring Boot 3.4.0 + Jakarta Servlet API
│   ├── Dockerfile                    # Multi-stage Maven + Eclipse Temurin 21 JRE image
│   ├── pom.xml                       # Dependencies (Web, Security, JPA, Flyway, MySQL, JWT, Bucket4j)
│   └── src/
│       ├── main/java/com/college/lms/
│       │   ├── OptOutLmsApplication.java
│       │   ├── common/
│       │   │   ├── config/           # SecurityConfig (CORS/CSP/Headers), ServletConfig, FlywayRepairConfig
│       │   │   ├── security/         # JwtAuthenticationFilter (OncePerRequestFilter), JwtTokenProvider
│       │   │   ├── servlet/          # LmsDiagnosticServlet (explicit Jakarta HttpServlet)
│       │   │   └── util/             # CookieUtils (HttpOnly, Secure, SameSite)
│       │   └── module/               # Domain modules: auth, user, department, student, instructor,
│       │                             # admin, course, ai, communication, certificate, portal, health
│       ├── main/resources/
│       │   ├── application.yml / application-dev.yml / application-prod.yml
│       │   └── db/migration/         # Flyway SQL migrations V1__... through V9__...
│       └── test/java/com/college/lms/# JUnit 5 unit & security test suites (15/15 passing)
├── frontend/                         # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── Dockerfile                    # Multi-stage Node 22 build + Nginx 1.27 Alpine
│   ├── nginx.conf                    # Security headers & SPA routing
│   └── src/
│       ├── App.tsx                   # Role-protected routing (/student/*, /instructor/*, /admin/*)
│       ├── lib/api-client.ts         # Axios client with credentials & base URL normalization
│       └── features/                 # Modular UI: auth, student, instructor, admin, course,
│                                     # quiz, attendance, ai, communication, certificate
├── docs/                             # Architecture, SRS, ERD, API, Security & Review 2 Presentation
├── docker-compose.yml                # Full-stack orchestration (MySQL 8.4 + Backend + Frontend)
└── DEVELOPMENT_STATUS.md             # Phase-by-phase implementation & verification log
```

---

## 🛠️ Technology Stack & Database Connectivity

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Backend & Servlets** | Java 21 LTS, Spring Boot 3.4.0, Embedded Tomcat | Jakarta `HttpServlet` (`LmsDiagnosticServlet`), `DispatcherServlet`, `OncePerRequestFilter` |
| **Database & Pool** | MySQL 8.4 LTS, HikariCP | 3NF normalized schema, InnoDB, Flyway automated migrations (`V1`–`V15`) |
| **Data Access** | Spring Data JPA (Hibernate 6) & `JdbcTemplate` | Entity repositories + optimized institutional/reporting queries |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS | Responsive 3-portal UI, Recharts analytics, Lucide icons |
| **AI Gateway** | Google Gemini API | Server-brokered Q&A and faculty question generation |
| **Security** | JWT in HttpOnly Cookies | `SameSite=None; Secure` (prod), BCrypt(12), CSP, CORS origin enforcement |
| **Testing** | JUnit 5, Spring Test | 15 automated unit & controller tests (`mvn test`) |
| **DevOps** | Docker & Docker Compose, Railway | Multi-container deployment |

---

## 📚 Project Documentation

Detailed architecture specifications are available in the [`docs/`](docs) directory:

- 📊 [Review 2 Presentation (PDF)](docs/Review_2_Presentation.pdf) | [Interactive HTML Slides](docs/Review_2_Presentation.html)
- 📄 [Software Requirements Specification (SRS)](docs/SRS.md)
- 🏗️ [System Architecture](docs/ARCHITECTURE.md)
- 🗄️ [Database Design Specification](docs/DATABASE_DESIGN.md)
- 📊 [Entity-Relationship Diagram (ERD)](docs/ER_DIAGRAM.md)
- 🔌 [REST API Documentation](docs/API_DOCUMENTATION.md)
- 🎨 [UI/UX Design System](docs/UI_UX_DESIGN.md)
- 🔒 [Security Architecture & Policies](docs/SECURITY.md)
- 🗺️ [Development Roadmap (12 Phases)](docs/DEVELOPMENT_ROADMAP.md)
- 🧪 [Testing Strategy](docs/TESTING_STRATEGY.md)
- 🚀 [Deployment & Operations Guide](docs/DEPLOYMENT.md)
- 📋 [Current Development Status](DEVELOPMENT_STATUS.md)

---

## 🚀 Quick Start & Requirements

### Prerequisites
- **Java**: JDK 21+
- **Node.js**: Node 20+ & npm
- **Database**: MySQL 8.4+ (or Docker Desktop)

### 1. Database Setup
Ensure MySQL 8.4 is running locally, then execute:
```sql
CREATE DATABASE IF NOT EXISTS optout_lms_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER IF NOT EXISTS 'lms_app'@'localhost' IDENTIFIED BY 'LmsSecretPass2026!';
GRANT ALL PRIVILEGES ON optout_lms_db.* TO 'lms_app'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Provide your `GEMINI_API_KEY` and update credentials as required.

### 3. Docker Compose Deployment (Recommended)
Run the full stack (MySQL 8.4, Spring Boot Backend, Nginx React Frontend):
```bash
docker compose up --build -d
```
- **Frontend**: `http://localhost:3000`
- **Backend API & Swagger**: `http://localhost:8080/swagger-ui.html`
- **Jakarta Servlet Diagnostics**: `http://localhost:8080/api/v1/servlet/status`

### 4. Local Development & Testing
```bash
# Run Backend Tests (15 JUnit 5 tests)
cd backend && ./mvnw test

# Start Backend Server
cd backend && ./mvnw spring-boot:run

# Build & Run Frontend
cd frontend && npm install && npm run build
cd frontend && npm run dev
```

---

## ⚖️ License
Proprietary academic software developed for institutional deployment.
