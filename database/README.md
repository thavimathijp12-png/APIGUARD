# APIGUARD Database Module (`apiguard_db`)

Standalone, local-only **MySQL 8.0+** database module for **APIGUARD**, prepared for future integration with the **Java 17 / Spring Boot 3** backend via **Spring Data JPA (Hibernate 6)** and **Flyway**.

> **Status Notice:** No database server has been connected, no SQL has been executed against a live MySQL instance from this repository, and the React frontend remains decoupled from this database until the Spring Boot backend is integrated.
>
> **Zero External Dependencies:** This module uses local MySQL 8 + SQL + Flyway only — **no API keys, paid APIs, or cloud database services are required.**

---

## Folder Structure

```text
database/
├── README.md                        # Setup & integration guide (this file)
├── schema.sql                       # CREATE DATABASE apiguard_db + 20 tables
├── sample_data.sql                  # Fictional, credential-free test records
├── er_diagram.md                    # Mermaid ER diagram & FK matrix
├── DATA_DICTIONARY.md               # Column dictionary & JPA mapping notes
└── flyway/
    ├── V1__init_schema.sql          # Flyway schema migration (no CREATE DB / USE)
    └── V2__seed_sample_data.sql     # Flyway dev/local seed migration (optional)
```

---

## Schema Highlights

- **Database:** `apiguard_db` (`InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`)
- **Primary keys:** `BIGINT UNSIGNED AUTO_INCREMENT` (JPA `Long` + `GenerationType.IDENTITY`)
- **Timestamps:** `DATETIME(6)` in UTC (`hibernate.jdbc.time_zone=UTC`)
- **Tables (20 total):**
  - 18 core tables: `roles`, `users`, `refresh_tokens`, `workspaces`, `workspace_members`, `projects`, `api_environments`, `api_endpoints`, `api_test_cases`, `test_assertions`, `test_suites`, `test_suite_items`, `test_executions`, `monitoring_configs`, `monitoring_results`, `incidents`, `notifications`, `audit_logs`
  - 2 blueprint-required additions: `environment_variables` (per-environment config with `is_secret` protection) and `incident_updates` (incident notes & timeline history)
- **Non-destructive:** No `DROP`, `TRUNCATE`, or `DELETE` statements.

---

## Option 1: Local Setup Using MySQL Workbench

1. Open **MySQL Workbench** and connect to your local MySQL 8.0+ server instance.
2. Open `database/schema.sql` (**File → Open SQL Script…**) and click **Execute** (lightning bolt icon).
   - Creates `apiguard_db` (if not exists) and all 20 tables in dependency order with foreign keys, unique constraints, check constraints, and indexes.
3. *(Optional for local testing)* Open `database/sample_data.sql` and click **Execute**.
   - Loads fictional APIGUARD records aligned with the frontend mock data.
4. Refresh the **Schemas** pane and verify all 20 tables appear under `apiguard_db`.
5. To view the visual diagram in MySQL Workbench: **Database → Reverse Engineer…** → select `apiguard_db`.

---

## Option 2: Spring Boot 3 + Flyway Integration

For the backend developer (separate Java 17 / Spring Boot 3 repository):

1. Copy the Flyway scripts into `src/main/resources/db/migration/`:
   - `V1__init_schema.sql` (always include)
   - `V2__seed_sample_data.sql` (include for local/dev profiles only; do **not** run demo seed data in production)
2. Ensure the MySQL database `apiguard_db` exists (`utf8mb4` / `utf8mb4_unicode_ci`).
3. Configure `application.properties` / `application.yml` using **environment variables** (never commit credentials):

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/apiguard_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        jdbc:
          time_zone: UTC
  flyway:
    enabled: true
    locations: classpath:db/migration
```

4. Use `ddl-auto: validate` so Hibernate verifies JPA entities against the Flyway-managed schema without altering tables.

---

## Security Reminders

- Never commit real database passwords, JWT signing keys, or API keys to Git.
- Replace the fictional `password_hash` placeholders in `sample_data.sql` using Spring Security's `PasswordEncoder` (BCrypt/Argon2) in any real authentication flow.
- Never persist raw `Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key`, or `Proxy-Authorization` headers in `api_endpoints.default_headers_json` or `audit_logs`.
- Encrypt `environment_variables.var_value` in the backend whenever `is_secret = 1`.
