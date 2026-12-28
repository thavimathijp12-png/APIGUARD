# APIGUARD — Java Spring Boot Backend

Modular monolithic backend for the **APIGUARD API Quality & Monitoring Platform**, built with:

- **Java 17** & **Spring Boot 3.3.5**
- **Spring Web**, **Spring Security** (Stateless JWT + BCrypt 12), **Spring Data JPA / Hibernate**
- **MySQL 8** + **Flyway** schema migrations (`V1__initial_schema.sql` & `V2__supporting_tables.sql`)
- **Jakarta Bean Validation**, **Springdoc OpenAPI / Swagger UI**
- **OpenPDF** & **Apache Commons CSV** report exports
- **JUnit 5** & **Mockito** automated tests

Base API URL: `http://localhost:8080/api/v1`  
Swagger UI: `http://localhost:8080/swagger-ui.html`  
CORS default origin: `http://localhost:5173`

---

## Prerequisites (Windows / VS Code)

1. **Java JDK 17** (`java -version`)
2. **Apache Maven 3.9+** (`mvn -version`)
3. **MySQL 8.0 Server** running locally on port `3306`

---

## 1. MySQL 8 Database Setup

Open MySQL Workbench or `mysql` shell and run:

```sql
CREATE DATABASE apiguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'apiguard_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_LOCAL_PASSWORD';
GRANT ALL PRIVILEGES ON apiguard.* TO 'apiguard_user'@'localhost';
FLUSH PRIVILEGES;
```

Flyway runs `V1__initial_schema.sql` (all 18 blueprint tables + seeded roles) and `V2__supporting_tables.sql` automatically when the backend starts.  
See `docs/DATABASE_SCHEMA.md` for details to review with your database teammate.

---

## 2. Environment Variables (PowerShell in VS Code Terminal)

Copy `backend/.env.example` as a reference and set variables in your VS Code PowerShell terminal before starting the server:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/apiguard?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8"
$env:DB_USERNAME="apiguard_user"
$env:DB_PASSWORD="REPLACE_WITH_STRONG_LOCAL_PASSWORD"
$env:JWT_SECRET=[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
$env:CORS_ALLOWED_ORIGINS="http://localhost:5173"
```

---

## 3. Build, Test, and Run (Windows VS Code Terminal)

```powershell
cd backend
mvn clean test
mvn clean package
mvn spring-boot:run
```

Frontend (in a second VS Code terminal, from the project root containing your teammate's React app):

```powershell
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` with `VITE_API_BASE_URL=http://localhost:8080/api/v1`.

---

## 4. Security Highlights

- **No hardcoded credentials or JWT secrets** — startup fails fast if `JWT_SECRET` is missing or shorter than 32 bytes.
- **Refresh token rotation & reuse detection** — opaque tokens are stored only as SHA-256 hashes; reusing a revoked token revokes the entire token family.
- **Strict outbound HTTP protections** in API Explorer, Testing, and Monitoring: allows only `http`/`https`, blocks `localhost`/`.local`/`.internal`, RFC 1918 private ranges, loopback, link-local / cloud metadata (`169.254.169.254`), multicast, and IPv4-mapped private IPv6 addresses, disables automatic redirects and re-validates every hop, and enforces timeouts + response size caps.
- **Sensitive header & payload redaction** for logs, history, API responses, and audit trails.
- **Rate limiting** on auth, explorer execution, and report exports (`429 Too Many Requests`).
- **Formula-injection safe CSV export** and **workspace isolation** verified on every request.

---

## 5. Module Checklist

| Module | Status | Notes |
|---|---|---|
| Authentication & Authorization | Implemented | Register, Login, Refresh Rotation, Logout, `/auth/me`, BCrypt, 4 Roles |
| Workspace & Project Management | Implemented | CRUD, isolation, members, role changes, invitations |
| API Registry | Implemented | CRUD, monitoring toggle, environments, project links |
| API Explorer / Request Runner | Implemented | GET/POST/PUT/PATCH/DELETE, collections, redacted history, safe outbound engine |
| Test Case Management | Implemented | CRUD, status/JSONPath/header/latency/body assertions, execution history |
| Test Suite Engine | Implemented | Ordered suite items, stop-on-failure, pass/fail totals, failure alerts |
| Monitoring Engine | Implemented | Intervals `1m`–`1h`, scheduler, atomic lock, uptime %, pause/resume |
| Incident Management | Implemented | Lifecycle, comments, timelines, resolve/reopen, auto-creation on repeated failure |
| Performance Analytics & Dashboard | Implemented | Real avg/min/max/P95/P99/error/throughput over stored records |
| Notifications | Implemented | In-app fan-out, read/unread state, preferences |
| Reports & Audit | Implemented | Summaries, saved history, CSV & PDF exports, redacted audit logs |
| Admin & Platform Health | Implemented | User list/role/status (`ADMIN`), `/health` & `/health/diagnostics` |
| Automated Unit Tests | Implemented | 9 JUnit 5 + Mockito test classes (run locally with `mvn clean test`) |
| Frontend Service Integration | Pending Upload | `APIGUARD-main` ZIP & Blueprint PDF were not attached to this workspace yet |
