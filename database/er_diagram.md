# APIGUARD Canonical ER Diagram (25 Tables)

Database: **`apiguard`** · Engine: **MySQL 8.0+ (InnoDB)** · Charset: **`utf8mb4`** · PKs: **`VARCHAR(36)` UUID** · Timestamps: **`DATETIME(3)` UTC**

> **Single source of truth:** `backend/src/main/resources/db/migration/V1__initial_schema.sql` (18 core tables) + `V2__supporting_tables.sql` (7 supporting tables).
> Legacy 20-table documentation is archived under [`database/legacy_20table/`](./legacy_20table/).

```mermaid
erDiagram
    roles ||--o{ users : role_id
    users ||--o{ refresh_tokens : user_id
    users ||--o{ workspaces : owner_id
    workspaces ||--o{ workspace_members : workspace_id
    users ||--o{ workspace_members : user_id
    roles ||--o{ workspace_members : role_id
    users ||--o{ workspace_members : invited_by
    workspaces ||--o{ projects : workspace_id
    users ||--o{ projects : created_by
    workspaces ||--o{ api_environments : workspace_id
    projects ||--o{ api_environments : project_id
    workspaces ||--o{ api_endpoints : workspace_id
    projects ||--o{ api_endpoints : project_id
    api_environments ||--o{ api_endpoints : environment_id
    users ||--o{ api_endpoints : created_by
    workspaces ||--o{ api_test_cases : workspace_id
    api_endpoints ||--o{ api_test_cases : api_endpoint_id
    users ||--o{ api_test_cases : created_by
    api_test_cases ||--o{ test_assertions : test_case_id
    workspaces ||--o{ test_suites : workspace_id
    projects ||--o{ test_suites : project_id
    users ||--o{ test_suites : created_by
    test_suites ||--o{ test_suite_items : test_suite_id
    api_test_cases ||--o{ test_suite_items : test_case_id
    workspaces ||--o{ test_executions : workspace_id
    api_test_cases ||--o{ test_executions : test_case_id
    test_suites ||--o{ test_executions : test_suite_id
    api_endpoints ||--o{ test_executions : api_endpoint_id
    users ||--o{ test_executions : triggered_by
    workspaces ||--o{ monitoring_configs : workspace_id
    api_endpoints ||--o{ monitoring_configs : api_endpoint_id
    workspaces ||--o{ monitoring_results : workspace_id
    monitoring_configs ||--o{ monitoring_results : monitoring_config_id
    api_endpoints ||--o{ monitoring_results : api_endpoint_id
    workspaces ||--o{ incidents : workspace_id
    api_endpoints ||--o{ incidents : api_endpoint_id
    users ||--o{ incidents : assigned_to
    users ||--o{ incidents : reported_by
    workspaces ||--o{ notifications : workspace_id
    users ||--o{ notifications : user_id
    workspaces ||--o{ audit_logs : workspace_id
    users ||--o{ audit_logs : user_id
    workspaces ||--o{ explorer_collections : workspace_id
    users ||--o{ explorer_collections : created_by
    workspaces ||--o{ explorer_history : workspace_id
    explorer_collections ||--o{ explorer_history : collection_id
    users ||--o{ explorer_history : user_id
    incidents ||--o{ incident_comments : incident_id
    users ||--o{ incident_comments : user_id
    incidents ||--o{ incident_timeline : incident_id
    users ||--o{ incident_timeline : actor_id
    workspaces ||--o{ workspace_invitations : workspace_id
    roles ||--o{ workspace_invitations : role_id
    users ||--o{ workspace_invitations : invited_by
    workspaces ||--o{ notification_preferences : workspace_id
    users ||--o{ notification_preferences : user_id
    workspaces ||--o{ generated_reports : workspace_id
    users ||--o{ generated_reports : generated_by
```

## Complete Foreign Key Relationship Matrix (58 FKs)

| # | Child Table | Constraint Name | FK Column | Parent Table.Column | ON DELETE |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `users` | `fk_users_role` | `role_id` | `roles.id` | `RESTRICT` |
| 2 | `refresh_tokens` | `fk_refresh_tokens_user` | `user_id` | `users.id` | `CASCADE` |
| 3 | `workspaces` | `fk_workspaces_owner` | `owner_id` | `users.id` | `RESTRICT` |
| 4 | `workspace_members` | `fk_ws_members_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 5 | `workspace_members` | `fk_ws_members_user` | `user_id` | `users.id` | `CASCADE` |
| 6 | `workspace_members` | `fk_ws_members_role` | `role_id` | `roles.id` | `RESTRICT` |
| 7 | `workspace_members` | `fk_ws_members_inviter` | `invited_by` | `users.id` | `SET NULL` |
| 8 | `projects` | `fk_projects_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 9 | `projects` | `fk_projects_creator` | `created_by` | `users.id` | `SET NULL` |
| 10 | `api_environments` | `fk_api_env_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 11 | `api_environments` | `fk_api_env_project` | `project_id` | `projects.id` | `SET NULL` |
| 12 | `api_endpoints` | `fk_api_endpoints_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 13 | `api_endpoints` | `fk_api_endpoints_project` | `project_id` | `projects.id` | `SET NULL` |
| 14 | `api_endpoints` | `fk_api_endpoints_env` | `environment_id` | `api_environments.id` | `SET NULL` |
| 15 | `api_endpoints` | `fk_api_endpoints_creator` | `created_by` | `users.id` | `SET NULL` |
| 16 | `api_test_cases` | `fk_test_cases_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 17 | `api_test_cases` | `fk_test_cases_endpoint` | `api_endpoint_id` | `api_endpoints.id` | `SET NULL` |
| 18 | `api_test_cases` | `fk_test_cases_creator` | `created_by` | `users.id` | `SET NULL` |
| 19 | `test_assertions` | `fk_test_assertions_case` | `test_case_id` | `api_test_cases.id` | `CASCADE` |
| 20 | `test_suites` | `fk_test_suites_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 21 | `test_suites` | `fk_test_suites_project` | `project_id` | `projects.id` | `SET NULL` |
| 22 | `test_suites` | `fk_test_suites_creator` | `created_by` | `users.id` | `SET NULL` |
| 23 | `test_suite_items` | `fk_suite_items_suite` | `test_suite_id` | `test_suites.id` | `CASCADE` |
| 24 | `test_suite_items` | `fk_suite_items_case` | `test_case_id` | `api_test_cases.id` | `CASCADE` |
| 25 | `test_executions` | `fk_test_exec_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 26 | `test_executions` | `fk_test_exec_case` | `test_case_id` | `api_test_cases.id` | `SET NULL` |
| 27 | `test_executions` | `fk_test_exec_suite` | `test_suite_id` | `test_suites.id` | `SET NULL` |
| 28 | `test_executions` | `fk_test_exec_endpoint` | `api_endpoint_id` | `api_endpoints.id` | `SET NULL` |
| 29 | `test_executions` | `fk_test_exec_user` | `triggered_by` | `users.id` | `SET NULL` |
| 30 | `monitoring_configs` | `fk_mon_cfg_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 31 | `monitoring_configs` | `fk_mon_cfg_endpoint` | `api_endpoint_id` | `api_endpoints.id` | `CASCADE` |
| 32 | `monitoring_results` | `fk_mon_res_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 33 | `monitoring_results` | `fk_mon_res_cfg` | `monitoring_config_id` | `monitoring_configs.id` | `CASCADE` |
| 34 | `monitoring_results` | `fk_mon_res_endpoint` | `api_endpoint_id` | `api_endpoints.id` | `CASCADE` |
| 35 | `incidents` | `fk_incidents_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 36 | `incidents` | `fk_incidents_endpoint` | `api_endpoint_id` | `api_endpoints.id` | `SET NULL` |
| 37 | `incidents` | `fk_incidents_assigned` | `assigned_to` | `users.id` | `SET NULL` |
| 38 | `incidents` | `fk_incidents_reporter` | `reported_by` | `users.id` | `SET NULL` |
| 39 | `notifications` | `fk_notifications_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 40 | `notifications` | `fk_notifications_user` | `user_id` | `users.id` | `CASCADE` |
| 41 | `audit_logs` | `fk_audit_logs_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 42 | `audit_logs` | `fk_audit_logs_user` | `user_id` | `users.id` | `SET NULL` |
| 43 | `explorer_collections` | `fk_exp_col_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 44 | `explorer_collections` | `fk_exp_col_user` | `created_by` | `users.id` | `SET NULL` |
| 45 | `explorer_history` | `fk_exp_hist_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 46 | `explorer_history` | `fk_exp_hist_col` | `collection_id` | `explorer_collections.id` | `SET NULL` |
| 47 | `explorer_history` | `fk_exp_hist_user` | `user_id` | `users.id` | `SET NULL` |
| 48 | `incident_comments` | `fk_inc_comments_inc` | `incident_id` | `incidents.id` | `CASCADE` |
| 49 | `incident_comments` | `fk_inc_comments_user` | `user_id` | `users.id` | `SET NULL` |
| 50 | `incident_timeline` | `fk_inc_timeline_inc` | `incident_id` | `incidents.id` | `CASCADE` |
| 51 | `incident_timeline` | `fk_inc_timeline_actor` | `actor_id` | `users.id` | `SET NULL` |
| 52 | `workspace_invitations` | `fk_ws_inv_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 53 | `workspace_invitations` | `fk_ws_inv_role` | `role_id` | `roles.id` | `RESTRICT` |
| 54 | `workspace_invitations` | `fk_ws_inv_user` | `invited_by` | `users.id` | `SET NULL` |
| 55 | `notification_preferences` | `fk_notif_pref_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 56 | `notification_preferences` | `fk_notif_pref_user` | `user_id` | `users.id` | `CASCADE` |
| 57 | `generated_reports` | `fk_gen_reports_ws` | `workspace_id` | `workspaces.id` | `CASCADE` |
| 58 | `generated_reports` | `fk_gen_reports_user` | `generated_by` | `users.id` | `SET NULL` |
