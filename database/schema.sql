-- ============================================================================
-- APIGUARD Canonical Database Schema (MySQL 8.0+) — 25 Tables
-- ============================================================================
-- Single Source of Truth:
--   backend/src/main/resources/db/migration/V1__initial_schema.sql (18 tables)
--   backend/src/main/resources/db/migration/V2__supporting_tables.sql (7 tables)
--
-- Database    : apiguard (matches Spring Boot application.properties default)
-- Engine      : InnoDB | Charset: utf8mb4 / utf8mb4_unicode_ci
-- PK Strategy : VARCHAR(36) UUID strings
-- Timestamps  : DATETIME(3) stored in UTC (hibernate.jdbc.time_zone=UTC)
-- Roles       : 4 canonical roles seeded (ADMIN, TEAM_LEAD, DEVELOPER, QA_ENGINEER)
--
-- IMPORTANT:
--   - Do NOT execute against apiguard_test (archived legacy 20-table reference DB).
--   - For Spring Boot + Flyway, keep ONLY backend/src/main/resources/db/migration/
--     as the authoritative Flyway migration folder.
--   - This file is a standalone convenience copy for MySQL Workbench inspection.
--   - Non-destructive: contains NO DROP, TRUNCATE, or DELETE statements.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS apiguard
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE apiguard;

-- ============================================================================
-- PART 1: Core 18 Tables + 4 Canonical Roles (from V1__initial_schema.sql)
-- ============================================================================

-- APIGUARD Database Migration V1: Core 18 Blueprint Tables
-- Target Engine: MySQL 8.0+ (utf8mb4, InnoDB, UTC timestamps)
-- Coordination Note: Review column names & UUID strategy with database teammate before production rollout.

CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(36) NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id VARCHAR(36) NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    avatar_url VARCHAR(500) NULL,
    job_title VARCHAR(100) NULL,
    timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
    last_login_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email),
    KEY idx_users_role_id (role_id),
    KEY idx_users_active (active),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    token_hash VARCHAR(128) NOT NULL,
    family_id VARCHAR(36) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    revoked TINYINT(1) NOT NULL DEFAULT 0,
    revoked_at DATETIME(3) NULL,
    replaced_by_token_id VARCHAR(36) NULL,
    user_agent VARCHAR(500) NULL,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_refresh_tokens_hash (token_hash),
    KEY idx_refresh_tokens_user (user_id),
    KEY idx_refresh_tokens_family (family_id),
    KEY idx_refresh_tokens_expires (expires_at),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workspaces (
    id VARCHAR(36) NOT NULL,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL,
    description VARCHAR(500) NULL,
    owner_id VARCHAR(36) NOT NULL,
    default_environment VARCHAR(60) NOT NULL DEFAULT 'production',
    settings_json JSON NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_workspaces_slug (slug),
    KEY idx_workspaces_owner (owner_id),
    CONSTRAINT fk_workspaces_owner FOREIGN KEY (owner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workspace_members (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    role_id VARCHAR(36) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    invited_by VARCHAR(36) NULL,
    joined_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_workspace_members_ws_user (workspace_id, user_id),
    KEY idx_workspace_members_user (user_id),
    KEY idx_workspace_members_role (role_id),
    CONSTRAINT fk_ws_members_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_ws_members_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_ws_members_role FOREIGN KEY (role_id) REFERENCES roles (id),
    CONSTRAINT fk_ws_members_inviter FOREIGN KEY (invited_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(140) NOT NULL,
    description VARCHAR(500) NULL,
    created_by VARCHAR(36) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_projects_ws_slug (workspace_id, slug),
    KEY idx_projects_workspace (workspace_id),
    CONSTRAINT fk_projects_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_projects_creator FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS api_environments (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NULL,
    name VARCHAR(80) NOT NULL,
    base_url VARCHAR(500) NOT NULL,
    variables_json JSON NULL,
    is_default TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_api_env_workspace (workspace_id),
    KEY idx_api_env_project (project_id),
    CONSTRAINT fk_api_env_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_api_env_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS api_endpoints (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NULL,
    environment_id VARCHAR(36) NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(1000) NULL,
    method VARCHAR(10) NOT NULL,
    base_url VARCHAR(500) NOT NULL,
    path VARCHAR(500) NOT NULL DEFAULT '',
    headers_json JSON NULL,
    query_params_json JSON NULL,
    request_body_sample LONGTEXT NULL,
    monitoring_enabled TINYINT(1) NOT NULL DEFAULT 0,
    timeout_ms INT NOT NULL DEFAULT 10000,
    expected_status INT NOT NULL DEFAULT 200,
    tags VARCHAR(500) NULL,
    created_by VARCHAR(36) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_api_endpoints_ws (workspace_id),
    KEY idx_api_endpoints_project (project_id),
    KEY idx_api_endpoints_env (environment_id),
    KEY idx_api_endpoints_monitoring (monitoring_enabled),
    KEY idx_api_endpoints_method (method),
    CONSTRAINT fk_api_endpoints_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_api_endpoints_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
    CONSTRAINT fk_api_endpoints_env FOREIGN KEY (environment_id) REFERENCES api_environments (id) ON DELETE SET NULL,
    CONSTRAINT fk_api_endpoints_creator FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS api_test_cases (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    api_endpoint_id VARCHAR(36) NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(1000) NULL,
    http_method VARCHAR(10) NOT NULL,
    request_url VARCHAR(1000) NOT NULL,
    headers_json JSON NULL,
    query_params_json JSON NULL,
    request_body LONGTEXT NULL,
    expected_status INT NOT NULL DEFAULT 200,
    timeout_ms INT NOT NULL DEFAULT 10000,
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    created_by VARCHAR(36) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_test_cases_ws (workspace_id),
    KEY idx_test_cases_endpoint (api_endpoint_id),
    CONSTRAINT fk_test_cases_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_test_cases_endpoint FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints (id) ON DELETE SET NULL,
    CONSTRAINT fk_test_cases_creator FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS test_assertions (
    id VARCHAR(36) NOT NULL,
    test_case_id VARCHAR(36) NOT NULL,
    assertion_type VARCHAR(40) NOT NULL,
    field_path VARCHAR(255) NULL,
    operator VARCHAR(30) NOT NULL,
    expected_value VARCHAR(1000) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_test_assertions_case (test_case_id),
    CONSTRAINT fk_test_assertions_case FOREIGN KEY (test_case_id) REFERENCES api_test_cases (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS test_suites (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(1000) NULL,
    stop_on_failure TINYINT(1) NOT NULL DEFAULT 0,
    created_by VARCHAR(36) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_test_suites_ws (workspace_id),
    KEY idx_test_suites_project (project_id),
    CONSTRAINT fk_test_suites_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_test_suites_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
    CONSTRAINT fk_test_suites_creator FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS test_suite_items (
    id VARCHAR(36) NOT NULL,
    test_suite_id VARCHAR(36) NOT NULL,
    test_case_id VARCHAR(36) NOT NULL,
    execution_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_suite_items_suite_case (test_suite_id, test_case_id),
    KEY idx_suite_items_order (test_suite_id, execution_order),
    CONSTRAINT fk_suite_items_suite FOREIGN KEY (test_suite_id) REFERENCES test_suites (id) ON DELETE CASCADE,
    CONSTRAINT fk_suite_items_case FOREIGN KEY (test_case_id) REFERENCES api_test_cases (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS test_executions (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    test_case_id VARCHAR(36) NULL,
    test_suite_id VARCHAR(36) NULL,
    api_endpoint_id VARCHAR(36) NULL,
    suite_run_id VARCHAR(36) NULL,
    triggered_by VARCHAR(36) NULL,
    status VARCHAR(20) NOT NULL,
    total_tests INT NOT NULL DEFAULT 1,
    passed_tests INT NOT NULL DEFAULT 0,
    failed_tests INT NOT NULL DEFAULT 0,
    http_status INT NULL,
    response_time_ms BIGINT NULL,
    response_body_snippet TEXT NULL,
    assertion_results_json JSON NULL,
    error_message VARCHAR(1000) NULL,
    executed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_test_exec_ws_time (workspace_id, executed_at),
    KEY idx_test_exec_case (test_case_id),
    KEY idx_test_exec_suite (test_suite_id),
    KEY idx_test_exec_suite_run (suite_run_id),
    KEY idx_test_exec_endpoint (api_endpoint_id),
    CONSTRAINT fk_test_exec_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_test_exec_case FOREIGN KEY (test_case_id) REFERENCES api_test_cases (id) ON DELETE SET NULL,
    CONSTRAINT fk_test_exec_suite FOREIGN KEY (test_suite_id) REFERENCES test_suites (id) ON DELETE SET NULL,
    CONSTRAINT fk_test_exec_endpoint FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints (id) ON DELETE SET NULL,
    CONSTRAINT fk_test_exec_user FOREIGN KEY (triggered_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS monitoring_configs (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    api_endpoint_id VARCHAR(36) NOT NULL,
    interval_code VARCHAR(10) NOT NULL DEFAULT '5m',
    interval_seconds INT NOT NULL DEFAULT 300,
    timeout_ms INT NOT NULL DEFAULT 10000,
    expected_status INT NOT NULL DEFAULT 200,
    failure_threshold INT NOT NULL DEFAULT 3,
    consecutive_failures INT NOT NULL DEFAULT 0,
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    paused TINYINT(1) NOT NULL DEFAULT 0,
    last_checked_at DATETIME(3) NULL,
    next_run_at DATETIME(3) NULL,
    last_status VARCHAR(20) NOT NULL DEFAULT 'UNKNOWN',
    last_response_time_ms BIGINT NULL,
    running_lock TINYINT(1) NOT NULL DEFAULT 0,
    lock_acquired_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_monitoring_configs_endpoint (api_endpoint_id),
    KEY idx_monitoring_configs_ws (workspace_id),
    KEY idx_monitoring_configs_due (enabled, paused, next_run_at),
    CONSTRAINT fk_mon_cfg_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_mon_cfg_endpoint FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS monitoring_results (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    monitoring_config_id VARCHAR(36) NOT NULL,
    api_endpoint_id VARCHAR(36) NOT NULL,
    status_code INT NULL,
    response_time_ms BIGINT NULL,
    success TINYINT(1) NOT NULL,
    error_message VARCHAR(1000) NULL,
    response_size_bytes BIGINT NULL,
    checked_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_mon_res_ws_time (workspace_id, checked_at),
    KEY idx_mon_res_cfg_time (monitoring_config_id, checked_at),
    KEY idx_mon_res_endpoint_time (api_endpoint_id, checked_at),
    KEY idx_mon_res_success (success),
    CONSTRAINT fk_mon_res_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_mon_res_cfg FOREIGN KEY (monitoring_config_id) REFERENCES monitoring_configs (id) ON DELETE CASCADE,
    CONSTRAINT fk_mon_res_endpoint FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS incidents (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    api_endpoint_id VARCHAR(36) NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'Medium',
    status VARCHAR(30) NOT NULL DEFAULT 'Open',
    source VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
    assigned_to VARCHAR(36) NULL,
    reported_by VARCHAR(36) NULL,
    acknowledged_at DATETIME(3) NULL,
    resolved_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_incidents_ws_status (workspace_id, status),
    KEY idx_incidents_ws_created (workspace_id, created_at),
    KEY idx_incidents_endpoint (api_endpoint_id),
    KEY idx_incidents_assigned (assigned_to),
    CONSTRAINT fk_incidents_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_incidents_endpoint FOREIGN KEY (api_endpoint_id) REFERENCES api_endpoints (id) ON DELETE SET NULL,
    CONSTRAINT fk_incidents_assigned FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_incidents_reporter FOREIGN KEY (reported_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NULL,
    user_id VARCHAR(36) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    reference_type VARCHAR(50) NULL,
    reference_id VARCHAR(36) NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    read_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_notifications_user_read (user_id, is_read, created_at),
    KEY idx_notifications_ws (workspace_id),
    CONSTRAINT fk_notifications_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NULL,
    user_id VARCHAR(36) NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(60) NOT NULL,
    resource_id VARCHAR(64) NULL,
    details_json JSON NULL,
    ip_address VARCHAR(64) NULL,
    user_agent VARCHAR(500) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_audit_logs_ws_time (workspace_id, created_at),
    KEY idx_audit_logs_user (user_id),
    KEY idx_audit_logs_action (action),
    CONSTRAINT fk_audit_logs_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Core Platform Roles
INSERT IGNORE INTO roles (id, name, description) VALUES
    ('00000000-0000-0000-0000-000000000001', 'ADMIN', 'Full platform and workspace administration'),
    ('00000000-0000-0000-0000-000000000002', 'TEAM_LEAD', 'Manage workspaces, team members, monitoring, and incidents'),
    ('00000000-0000-0000-0000-000000000003', 'DEVELOPER', 'Manage APIs, run explorer requests, and resolve incidents'),
    ('00000000-0000-0000-0000-000000000004', 'QA_ENGINEER', 'Create and execute test cases, test suites, and view monitoring');

-- ============================================================================
-- PART 2: Supporting 7 Tables (from V2__supporting_tables.sql)
-- ============================================================================

-- APIGUARD Database Migration V2: Supporting Feature Tables
-- Coordination Note: Required by Explorer, Incident collaboration, Team Invitations,
-- Notification Preferences, and Report History. Please approve with database teammate.

CREATE TABLE IF NOT EXISTS explorer_collections (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500) NULL,
    created_by VARCHAR(36) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_exp_col_ws (workspace_id),
    CONSTRAINT fk_exp_col_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_exp_col_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS explorer_history (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    collection_id VARCHAR(36) NULL,
    user_id VARCHAR(36) NULL,
    name VARCHAR(150) NULL,
    method VARCHAR(10) NOT NULL,
    url VARCHAR(1000) NOT NULL,
    headers_json JSON NULL,
    query_params_json JSON NULL,
    request_body LONGTEXT NULL,
    response_status INT NULL,
    response_headers_json JSON NULL,
    response_body LONGTEXT NULL,
    response_time_ms BIGINT NULL,
    error_message VARCHAR(1000) NULL,
    executed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_exp_hist_ws_time (workspace_id, executed_at),
    KEY idx_exp_hist_collection (collection_id),
    KEY idx_exp_hist_user (user_id),
    CONSTRAINT fk_exp_hist_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_exp_hist_col FOREIGN KEY (collection_id) REFERENCES explorer_collections (id) ON DELETE SET NULL,
    CONSTRAINT fk_exp_hist_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS incident_comments (
    id VARCHAR(36) NOT NULL,
    incident_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NULL,
    comment TEXT NOT NULL,
    is_system_event TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_inc_comments_inc_time (incident_id, created_at),
    CONSTRAINT fk_inc_comments_inc FOREIGN KEY (incident_id) REFERENCES incidents (id) ON DELETE CASCADE,
    CONSTRAINT fk_inc_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS incident_timeline (
    id VARCHAR(36) NOT NULL,
    incident_id VARCHAR(36) NOT NULL,
    actor_id VARCHAR(36) NULL,
    event_type VARCHAR(50) NOT NULL,
    message VARCHAR(500) NOT NULL,
    old_value VARCHAR(120) NULL,
    new_value VARCHAR(120) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_inc_timeline_inc_time (incident_id, created_at),
    CONSTRAINT fk_inc_timeline_inc FOREIGN KEY (incident_id) REFERENCES incidents (id) ON DELETE CASCADE,
    CONSTRAINT fk_inc_timeline_actor FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS workspace_invitations (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    email VARCHAR(190) NOT NULL,
    role_id VARCHAR(36) NOT NULL,
    invited_by VARCHAR(36) NULL,
    token_hash VARCHAR(128) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    expires_at DATETIME(3) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_ws_inv_token (token_hash),
    KEY idx_ws_inv_ws_email (workspace_id, email),
    CONSTRAINT fk_ws_inv_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_ws_inv_role FOREIGN KEY (role_id) REFERENCES roles (id),
    CONSTRAINT fk_ws_inv_user FOREIGN KEY (invited_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_preferences (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    email_enabled TINYINT(1) NOT NULL DEFAULT 1,
    incident_alerts TINYINT(1) NOT NULL DEFAULT 1,
    monitoring_alerts TINYINT(1) NOT NULL DEFAULT 1,
    test_failure_alerts TINYINT(1) NOT NULL DEFAULT 1,
    weekly_report_enabled TINYINT(1) NOT NULL DEFAULT 0,
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uk_notif_pref_ws_user (workspace_id, user_id),
    CONSTRAINT fk_notif_pref_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_pref_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS generated_reports (
    id VARCHAR(36) NOT NULL,
    workspace_id VARCHAR(36) NOT NULL,
    name VARCHAR(200) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    format VARCHAR(10) NOT NULL DEFAULT 'JSON',
    period_start DATETIME(3) NULL,
    period_end DATETIME(3) NULL,
    summary_json JSON NULL,
    generated_by VARCHAR(36) NULL,
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_gen_reports_ws_time (workspace_id, created_at),
    CONSTRAINT fk_gen_reports_ws FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_gen_reports_user FOREIGN KEY (generated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
