# APIGUARD Data Dictionary & JPA Mapping Guide

Database: **`apiguard_db`** (MySQL 8.0+, `InnoDB`, `utf8mb4_unicode_ci`)

## Spring Data JPA / Hibernate 6 Conventions

| MySQL Type | Java / JPA Type | Notes |
| :--- | :--- | :--- |
| `BIGINT UNSIGNED AUTO_INCREMENT` | `Long` | `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)` |
| `DATETIME(6)` | `Instant` or `OffsetDateTime` | Set `spring.jpa.properties.hibernate.jdbc.time_zone=UTC` |
| `TINYINT(1)` | `Boolean` | Mapped cleanly by Hibernate 6 |
| `VARCHAR(...)` with `CHECK` | `Enum` | Use `@Enumerated(EnumType.STRING)` |
| `JSON` | `String` / `Map<String, Object>` / `List<...>` | Use Hibernate 6 `@JdbcTypeCode(SqlTypes.JSON)` |
| `DECIMAL(5,2)` | `BigDecimal` | Exact percentage storage (`0.00` to `100.00`) |
| `CHAR(64)` | `String` | Fixed-length SHA-256 hex digest |

## Security Rules for Backend Integration

1. **Passwords (`users.password_hash`):** Hash with BCrypt or Argon2 via Spring Security `PasswordEncoder`. Never log or return.
2. **Refresh tokens (`refresh_tokens.token_hash`):** Persist only the SHA-256 hash of the opaque refresh token.
3. **Request headers (`api_endpoints.default_headers_json`):** Never store plain-text `Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key`, or `Proxy-Authorization` values. Use metadata (`isSecret: true, value: null`) or encrypted/vault references only.
4. **Environment secrets (`environment_variables`):** When `is_secret = 1`, encrypt `var_value` at the application layer (e.g., AES-256-GCM) or store a vault reference only. Mask values in API responses and exclude from `audit_logs`.
5. **Workspace isolation:** Validate that referenced `project_id`, `environment_id`, `api_endpoint_id`, `test_case_id`, `test_suite_id`, and `incident_id` all belong to the authenticated request's `workspace_id` (`X-Workspace-Id`).

## Table-by-Table Overview

### 1. `roles`
System RBAC role catalog (`ADMIN`, `TEAM_LEAD`, `DEVELOPER`, `TESTER`, `VIEWER`).
- Unique: `uk_roles_name (name)`.
- `permissions_json`: JSON map of module → max action level.

### 2. `users`
Application user accounts.
- Unique: `uk_users_email (email)`.
- `status`: `ACTIVE` | `INACTIVE` | `LOCKED`.

### 3. `refresh_tokens`
Hashed refresh tokens for session rotation and revocation.
- Unique: `uk_refresh_tokens_hash (token_hash)`.
- Active lookup index: `(user_id, revoked_at, expires_at)`.

### 4. `workspaces`
Multi-tenant root entity matching `X-Workspace-Id`.
- Unique: `uk_workspaces_code (code)`.
- `default_environment`: `Development` | `Testing` | `Staging` | `Production`.

### 5. `workspace_members`
Maps users to workspaces with a role and membership status.
- Unique: `uk_workspace_members_ws_user (workspace_id, user_id)`.
- `status`: `INVITED` | `ACTIVE` | `INACTIVE`.

### 6. `projects`
Logical API groupings within a workspace.
- Unique: `uk_projects_ws_id (workspace_id, id)`, `uk_projects_ws_code (workspace_id, code)`, `uk_projects_ws_name (workspace_id, name)`.

### 7. `api_environments`
Environment definitions per workspace (`DEV`, `QA`, `STG`, `PROD`).
- Unique: `uk_api_env_ws_id`, `uk_api_env_ws_name`, `uk_api_env_ws_short`.

### 8. `environment_variables` *(added)*
Per-environment configuration variables with secret protection flag.
- Unique: `uk_env_vars_env_key (environment_id, var_key)`.
- `is_secret`: `0` (plain config) | `1` (encrypted/vault reference only).

### 9. `api_endpoints`
API Registry catalog with default headers & query params metadata.
- Unique: `uk_api_endpoints_ws_id`, `uk_api_endpoints_unique (workspace_id, environment_id, http_method, url(255))`.
- `http_method`: `GET` | `POST` | `PUT` | `PATCH` | `DELETE`.
- `health_status`: `HEALTHY` | `DEGRADED` | `FAILED` | `INACTIVE`.
- `url`: Must start with `http://` or `https://`.
- `default_headers_json` / `default_query_params_json`: JSON arrays of `{ "key", "value", "isSecret", "description" }`.

### 10. `api_test_cases`
API test definitions linked to an endpoint.
- `test_type`: `STATUS_CODE_VALIDATION` | `RESPONSE_TIME_VALIDATION` | `JSON_FIELD_VALIDATION` | `RESPONSE_BODY_VALIDATION` | `HEADER_VALIDATION`.
- `priority`: `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`.
- `last_result`: `PASSED` | `FAILED` | `PENDING`.

### 11. `test_assertions`
Ordered assertion rules attached to a test case.
- `operator`: `EQUALS` | `NOT_EQUALS` | `CONTAINS` | `DOES_NOT_CONTAIN` | `GREATER_THAN` | `LESS_THAN` | `EXISTS` | `DOES_NOT_EXIST`.

### 12. `test_suites`
Logical test suites per workspace/project/environment.
- Unique: `uk_test_suites_ws_id`, `uk_test_suites_ws_name (workspace_id, name)`.

### 13. `test_suite_items`
Ordered junction table assigning test cases to suites.
- Unique: `uk_suite_items_pair (test_suite_id, test_case_id)`, `uk_suite_items_order (test_suite_id, execution_order)`.

### 14. `test_executions`
Historical execution logs for standalone or suite test runs.
- `status`: `PASSED` | `FAILED` | `ERROR` | `STOPPED`.
- `assertion_results_json`: Per-assertion actual vs expected result array.

### 15. `monitoring_configs`
1:1 synthetic monitoring configuration per API endpoint.
- Unique: `uk_mon_configs_ws_id`, `uk_mon_configs_endpoint (api_endpoint_id)`.
- `check_interval`: `1m` | `5m` | `10m` | `15m` | `30m` | `1h`.
- `health_status`: `HEALTHY` | `DEGRADED` | `DOWN` | `PAUSED`.
- `uptime_percent`: `0.00`–`100.00`.

### 16. `monitoring_results`
Time-series probe check results.
- `result_status`: `HEALTHY` | `DEGRADED` | `DOWN`.
- Indexes: `(monitoring_config_id, checked_at)`, `(api_endpoint_id, checked_at)`, `(result_status, checked_at)`.

### 17. `incidents`
Incident records with triage ownership, linked evidence, and MTTA/MTTR fields.
- Unique: `uk_incidents_ws_id`, `uk_incidents_code`.
- `severity`: `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`.
- `status`: `OPEN` | `INVESTIGATING` | `IDENTIFIED` | `MONITORING` | `RESOLVED`.
- Resolution fields: `acknowledged_at`, `resolved_at`, `resolution_minutes`, `resolution_summary`.

### 18. `incident_updates` *(added)*
Chronological incident notes and status/assignment/resolution history.
- `update_type`: `CREATED` | `STATUS_CHANGED` | `ASSIGNED` | `SEVERITY_CHANGED` | `COMMENT` | `RESOLVED` | `REOPENED`.
- `is_internal`: `1` (internal note) | `0` (external/shared note).

### 19. `notifications`
In-app workspace notifications per user.
- `severity`: `CRITICAL` | `WARNING` | `INFO` | `SUCCESS`.
- Unread inbox index: `(user_id, is_read, created_at)`.

### 20. `audit_logs`
Immutable audit trail of workspace actions (no secrets stored).
- Indexes: `(workspace_id, created_at)`, `(entity_type, entity_id)`, `(actor_user_id, created_at)`.
