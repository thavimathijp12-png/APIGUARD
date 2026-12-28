# APIGUARD Database Module (`apiguard` — Canonical 25-Table Schema)

The **single source of truth** for APIGUARD's database schema is the Spring Boot Flyway migration directory:

```text
backend/src/main/resources/db/migration/
├── V1__initial_schema.sql      # 18 core tables + 4 canonical roles
└── V2__supporting_tables.sql   # 7 supporting tables
```

This `database/` folder provides **canonical documentation, standalone MySQL Workbench scripts, and fictional sample data** aligned 1:1 with those 25 tables — **without** duplicating Flyway migrations.

> **Important:**
> - **Do NOT** place duplicate `V1__...` or `V2__...` Flyway files inside `database/`.
> - The previous 20-table (`BIGINT UNSIGNED`) database design is preserved read-only inside [`database/legacy_20table/`](./legacy_20table/).
> - Any existing local **`apiguard_test`** MySQL database should remain **untouched** as the archived 20-table reference DB.

---

## Folder Structure

```text
database/
├── README.md                   # This guide
├── schema.sql                  # Standalone 25-table copy (CREATE DATABASE apiguard)
├── sample_data.sql             # Fictional, credential-free UUID seed data (25/25 tables)
├── er_diagram.md               # Mermaid ER diagram + all 58 FK relationships
├── DATA_DICTIONARY.md          # Column/type dictionary, 4 canonical roles & JPA notes
└── legacy_20table/             # Archived original 20-table BIGINT UNSIGNED module
    ├── README.md
    ├── schema.sql
    ├── sample_data.sql
    ├── er_diagram.md
    ├── DATA_DICTIONARY.md
    └── flyway/
        ├── V1__init_schema.sql
        └── V2__seed_sample_data.sql
```

---

## Local Setup Options

### Option 1: Spring Boot + Flyway (Recommended)
1. Create an empty database named **`apiguard`** (`utf8mb4` / `utf8mb4_unicode_ci`).
2. Provide `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` as environment variables (never commit credentials).
3. Start the Spring Boot backend (`backend/`); Flyway automatically runs `V1__initial_schema.sql` and `V2__supporting_tables.sql`, and Hibernate validates all 25 entities (`ddl-auto=validate`).

### Option 2: MySQL Workbench Inspection
1. Open `database/schema.sql` in **MySQL Workbench** and execute it against your local MySQL 8.0+ server to create **`apiguard`** with all 25 tables and 4 canonical roles.
2. *(Optional, local/dev only)* Execute `database/sample_data.sql` to populate fictional UUID sample records across all 25 tables.
3. Never execute `sample_data.sql` in production.

---

## Schema Quick Reference

- **Database name:** `apiguard` (matches `backend/src/main/resources/application.properties`)
- **Engine / Charset:** `InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`
- **Primary keys:** `VARCHAR(36)` UUID strings
- **Timestamps:** `DATETIME(3)` stored in UTC
- **Tables / FKs:** **25 tables**, **58 foreign keys**
- **Canonical roles:** `ADMIN`, `TEAM_LEAD`, `DEVELOPER`, `QA_ENGINEER`
