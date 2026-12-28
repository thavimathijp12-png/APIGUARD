# APIGUARD Canonical Data Dictionary & JPA Mapping Guide (25 Tables)

Database: **`apiguard`** (MySQL 8.0+, `InnoDB`, `utf8mb4_unicode_ci`)

> **Single source of truth:** `backend/src/main/resources/db/migration/V1__initial_schema.sql` (18 core tables) and `V2__supporting_tables.sql` (7 supporting tables).
> Legacy 20-table documentation is preserved in [`database/legacy_20table/`](./legacy_20table/).

## Spring Data JPA / Hibernate 6 Mapping Conventions

| MySQL Type | Java / JPA Type | Notes |
| :--- | :--- | :--- |
| `VARCHAR(36)` (PK/FK) | `String` | UUID string generated in application layer |
| `DATETIME(3)` | `Instant` | UTC (`spring.jpa.properties.hibernate.jdbc.time_zone=UTC`) |
| `TINYINT(1)` | `Boolean` | Boolean flag |
| `VARCHAR(...)` | `String` / `Enum` | `@Enumerated(EnumType.STRING)` |
| `JSON` | `String` / JSON map | Mapped via Hibernate 6 / converter |
| `LONGTEXT` / `TEXT` | `String` | Request/response payloads and descriptions |

## Canonical Platform Roles (`RoleName.java` & `V1__initial_schema.sql`)

| Fixed UUID | Role Name | Description |
| :--- | :--- | :--- |
| `00000000-0000-0000-0000-000000000001` | `ADMIN` | Full platform and workspace administration |
| `00000000-0000-0000-0000-000000000002` | `TEAM_LEAD` | Manage workspaces, team members, monitoring, and incidents |
| `00000000-0000-0000-0000-000000000003` | `DEVELOPER` | Manage APIs, run explorer requests, and resolve incidents |
| `00000000-0000-0000-0000-000000000004` | `QA_ENGINEER` | Create and execute test cases, test suites, and view monitoring |

## Security Rules

1. **Passwords (`users.password_hash`):** BCrypt/Argon2 hashes only; never log or expose.
2. **Tokens (`refresh_tokens.token_hash`, `workspace_invitations.token_hash`):** Persist hashes only — never raw tokens.
3. **Request headers (`api_endpoints.headers_json`, `api_test_cases.headers_json`, `explorer_history.headers_json`):** Never store plain-text `Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key`, or `Proxy-Authorization` values.
4. **Environment variables (`api_environments.variables_json`):** Do **not** store plain-text secrets inside `variables_json`. Keep secrets outside the database or encrypted at the application layer.
5. **Audit logs (`audit_logs`):** Never record raw passwords, tokens, or sensitive headers in `details_json`.

## 25 Canonical Tables

### From `V1__initial_schema.sql` (18 Core Tables)

| # | Table | Purpose |
| :---: | :--- | :--- |
| 1 | `roles` | Canonical 4 platform roles (`ADMIN`, `TEAM_LEAD`, `DEVELOPER`, `QA_ENGINEER`) |
| 2 | `users` | Application user accounts (`role_id`, `active`, `last_login_at`, `timezone`) |
| 3 | `refresh_tokens` | Rotatable hashed refresh tokens with `family_id` reuse detection |
| 4 | `workspaces` | Multi-tenant workspace root (`slug`, `owner_id`, `settings_json`) |
| 5 | `workspace_members` | Workspace membership join table (`workspace_id`, `user_id`, `role_id`, `status`) |
| 6 | `projects` | Logical API groupings within a workspace (`slug`) |
| 7 | `api_environments` | Environment configs (`base_url`, `variables_json`, `is_default`) |
| 8 | `api_endpoints` | API Registry endpoints (`method`, `base_url`, `path`, `headers_json`, `query_params_json`, `tags`) |
| 9 | `api_test_cases` | Reusable API test definitions (`http_method`, `request_url`, `expected_status`, `timeout_ms`) |
| 10 | `test_assertions` | Assertion rules attached to test cases (`assertion_type`, `field_path`, `operator`, `expected_value`) |
| 11 | `test_suites` | Grouped test suites (`stop_on_failure`, `project_id`) |
| 12 | `test_suite_items` | Ordered mapping between `test_suites` and `api_test_cases` |
| 13 | `test_executions` | Standalone and suite test execution results (`suite_run_id`, `assertion_results_json`) |
| 14 | `monitoring_configs` | 1:1 synthetic monitoring config per endpoint (`interval_code`, `running_lock`, `failure_threshold`) |
| 15 | `monitoring_results` | Time-series probe outcomes (`status_code`, `response_time_ms`, `success`, `response_size_bytes`) |
| 16 | `incidents` | Incident lifecycle records (`severity`, `status`, `source`, `assigned_to`, `acknowledged_at`, `resolved_at`) |
| 17 | `notifications` | User-scoped notifications (`type`, `reference_type`, `reference_id`, `is_read`) |
| 18 | `audit_logs` | Immutable action audit trail (`resource_type`, `resource_id`, `details_json`, `ip_address`, `user_agent`) |

### From `V2__supporting_tables.sql` (7 Supporting Tables)

| # | Table | Purpose |
| :---: | :--- | :--- |
| 19 | `explorer_collections` | Saved API Explorer request collections per workspace |
| 20 | `explorer_history` | API Explorer request/response history (sensitive headers redacted) |
| 21 | `incident_comments` | Internal comments and system notes linked to `incidents` |
| 22 | `incident_timeline` | Chronological lifecycle audit events (`old_value`, `new_value`) linked to `incidents` |
| 23 | `workspace_invitations` | Pending/accepted workspace invitations with hashed token (`token_hash`) |
| 24 | `notification_preferences` | Per-user, per-workspace notification channel toggles |
| 25 | `generated_reports` | Generated SLA/monitoring/test report metadata (`summary_json`, `format`, `file_size_bytes`) |

## Future Enhancement Notes

- Backend migrations currently declare **0 `CHECK` constraints**; enum validation is handled in Java. Adding non-breaking MySQL 8 `CHECK` constraints can be reviewed later as a `V3__...sql` migration with the backend team.
- A dedicated `environment_variables` table with `is_secret` flagging (from [`legacy_20table/`](./legacy_20table/)) is deferred until backend entity/service support is planned.
