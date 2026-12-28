# APIGUARD Database ER Diagram (20 Tables)

Database: **`apiguard_db`** · Engine: **MySQL 8.0+ (InnoDB)** · Charset: **`utf8mb4`**

> Consists of the **18 core tables** plus **2 blueprint-required tables**: `environment_variables` (secure environment config) and `incident_updates` (incident notes & timeline history).

```mermaid
erDiagram
    roles ||--o{ workspace_members : assigns
    users ||--o{ workspace_members : joins
    users ||--o{ refresh_tokens : owns
    users ||--o{ notifications : receives
    users ||--o{ audit_logs : performs
    users ||--o{ incident_updates : authors
    workspaces ||--o{ workspace_members : contains
    workspaces ||--o{ projects : organizes
    workspaces ||--o{ api_environments : defines
    workspaces ||--o{ environment_variables : scopes
    workspaces ||--o{ api_endpoints : scopes
    workspaces ||--o{ test_suites : scopes
    workspaces ||--o{ incidents : tracks
    workspaces ||--o{ incident_updates : scopes
    workspaces ||--o{ notifications : scopes
    workspaces ||--o{ audit_logs : records
    projects ||--o{ api_endpoints : groups
    projects ||--o{ test_suites : groups
    api_environments ||--o{ environment_variables : configures
    api_environments ||--o{ api_endpoints : hosts
    api_environments ||--o{ test_suites : targets
    api_endpoints ||--o{ api_test_cases : tested_by
    api_endpoints ||--o| monitoring_configs : monitored_by
    api_endpoints ||--o{ monitoring_results : logs
    api_endpoints ||--o{ incidents : affects
    api_test_cases ||--o{ test_assertions : validates
    api_test_cases ||--o{ test_suite_items : included_in
    api_test_cases ||--o{ test_executions : executes
    test_suites ||--o{ test_suite_items : contains
    test_suites ||--o{ test_executions : groups
    monitoring_configs ||--o{ monitoring_results : produces
    monitoring_results ||--o{ incidents : triggers
    test_executions ||--o{ incidents : triggers
    incidents ||--o{ incident_updates : logs_history
    incidents ||--o{ notifications : generates
```

## Relationship Matrix & Referential Integrity

| Child Table | FK Column | Parent Table | Cardinality | ON DELETE |
| :--- | :--- | :--- | :--- | :--- |
| `refresh_tokens` | `user_id` | `users` | N : 1 | `CASCADE` |
| `workspaces` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `workspace_members` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `workspace_members` | `user_id` | `users` | N : 1 | `CASCADE` |
| `workspace_members` | `role_id` | `roles` | N : 1 | `RESTRICT` |
| `workspace_members` | `invited_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `projects` | `workspace_id` | `workspaces` | N : 1 | `RESTRICT` |
| `projects` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `api_environments` | `workspace_id` | `workspaces` | N : 1 | `RESTRICT` |
| `environment_variables` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `environment_variables` | `environment_id` | `api_environments` | N : 1 | `CASCADE` |
| `environment_variables` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `api_endpoints` | `workspace_id` | `workspaces` | N : 1 | `RESTRICT` |
| `api_endpoints` | `project_id` | `projects` | N : 1 | `RESTRICT` |
| `api_endpoints` | `environment_id` | `api_environments` | N : 1 | `RESTRICT` |
| `api_endpoints` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `api_test_cases` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `api_test_cases` | `api_endpoint_id` | `api_endpoints` | N : 1 | `CASCADE` |
| `api_test_cases` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `test_assertions` | `test_case_id` | `api_test_cases` | N : 1 | `CASCADE` |
| `test_suites` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `test_suites` | `project_id` | `projects` | N : 1 | `RESTRICT` |
| `test_suites` | `environment_id` | `api_environments` | N : 1 | `RESTRICT` |
| `test_suites` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `test_suite_items` | `test_suite_id` | `test_suites` | N : 1 | `CASCADE` |
| `test_suite_items` | `test_case_id` | `api_test_cases` | N : 1 | `CASCADE` |
| `test_executions` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `test_executions` | `test_case_id` | `api_test_cases` | N : 1 | `CASCADE` |
| `test_executions` | `test_suite_id` | `test_suites` | N : 1 (nullable) | `SET NULL` |
| `test_executions` | `triggered_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `monitoring_configs` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `monitoring_configs` | `api_endpoint_id` | `api_endpoints` | 1 : 1 | `CASCADE` |
| `monitoring_configs` | `created_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `monitoring_results` | `monitoring_config_id` | `monitoring_configs` | N : 1 | `CASCADE` |
| `monitoring_results` | `api_endpoint_id` | `api_endpoints` | N : 1 | `CASCADE` |
| `incidents` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `incidents` | `api_endpoint_id` | `api_endpoints` | N : 1 | `RESTRICT` |
| `incidents` | `monitoring_result_id` | `monitoring_results` | N : 1 (nullable) | `SET NULL` |
| `incidents` | `test_execution_id` | `test_executions` | N : 1 (nullable) | `SET NULL` |
| `incidents` | `assignee_id` | `users` | N : 1 (nullable) | `SET NULL` |
| `incidents` | `reported_by` | `users` | N : 1 (nullable) | `SET NULL` |
| `incident_updates` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `incident_updates` | `incident_id` | `incidents` | N : 1 | `CASCADE` |
| `incident_updates` | `author_user_id` | `users` | N : 1 (nullable) | `SET NULL` |
| `notifications` | `workspace_id` | `workspaces` | N : 1 | `CASCADE` |
| `notifications` | `user_id` | `users` | N : 1 | `CASCADE` |
| `notifications` | `incident_id` | `incidents` | N : 1 (nullable) | `SET NULL` |
| `audit_logs` | `workspace_id` | `workspaces` | N : 1 (nullable) | `SET NULL` |
| `audit_logs` | `actor_user_id` | `users` | N : 1 (nullable) | `SET NULL` |
