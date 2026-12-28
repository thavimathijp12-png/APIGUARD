-- ============================================================================
-- APIGUARD Database Schema (MySQL 8.0+)
-- ============================================================================
-- Database    : apiguard_db
-- Engine      : InnoDB
-- Charset     : utf8mb4 / utf8mb4_unicode_ci
-- PK Strategy : BIGINT UNSIGNED AUTO_INCREMENT (Spring Data JPA Long IDENTITY)
-- Timestamps  : DATETIME(6) stored in UTC (hibernate.jdbc.time_zone=UTC)
-- Tables      : 20 (18 core + environment_variables + incident_updates)
--
-- Safety & Compliance:
--   - Non-destructive: uses CREATE DATABASE / CREATE TABLE IF NOT EXISTS only.
--   - Contains NO DROP, TRUNCATE, or DELETE statements.
--   - Contains NO credentials, passwords, or API keys.
--   - Sensitive headers (Authorization, Cookie, Set-Cookie, X-Api-Key,
--     Proxy-Authorization) must NEVER be stored in plain text in
--     api_endpoints.default_headers_json.
--   - When environment_variables.is_secret = 1, var_value must store
--     application-layer encrypted ciphertext (e.g. AES-256-GCM) or a
--     vault reference placeholder — never plain text.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `apiguard_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `apiguard_db`;

-- ----------------------------------------------------------------------------
-- 1. roles
-- RBAC role definitions aligned with APIGUARD Team Management (5 system roles).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
    `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name`             VARCHAR(50)     NOT NULL,
    `description`      VARCHAR(255)    NULL,
    `permissions_json` JSON            NOT NULL,
    `is_system`        TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at`       DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`       DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_roles_name` (`name`),
    CONSTRAINT `chk_roles_name` CHECK (`name` IN ('ADMIN', 'TEAM_LEAD', 'DEVELOPER', 'TESTER', 'VIEWER')),
    CONSTRAINT `chk_roles_is_system` CHECK (`is_system` IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. users
-- Application user accounts. password_hash stores BCrypt/Argon2 hashes only.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `full_name`      VARCHAR(120)    NOT NULL,
    `email`          VARCHAR(190)    NOT NULL,
    `password_hash`  VARCHAR(255)    NOT NULL,
    `initials`       VARCHAR(8)      NOT NULL,
    `job_title`      VARCHAR(120)    NULL,
    `timezone`       VARCHAR(64)     NOT NULL DEFAULT 'UTC',
    `status`         VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    `last_active_at` DATETIME(6)     NULL,
    `created_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_users_email` (`email`),
    KEY `idx_users_status` (`status`),
    CONSTRAINT `chk_users_status` CHECK (`status` IN ('ACTIVE', 'INACTIVE', 'LOCKED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. refresh_tokens
-- Hashed opaque refresh tokens for future Spring Security JWT rotation.
-- Raw tokens must never be persisted.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT UNSIGNED NOT NULL,
    `token_hash`  CHAR(64)        NOT NULL,
    `device_info` VARCHAR(255)    NULL,
    `expires_at`  DATETIME(6)     NOT NULL,
    `revoked_at`  DATETIME(6)     NULL,
    `created_at`  DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_refresh_tokens_hash` (`token_hash`),
    KEY `idx_refresh_tokens_user_active` (`user_id`, `revoked_at`, `expires_at`),
    CONSTRAINT `fk_refresh_tokens_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. workspaces
-- Top-level multi-tenant scope matching X-Workspace-Id header.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `workspaces` (
    `id`                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`                    VARCHAR(64)     NOT NULL,
    `name`                    VARCHAR(120)    NOT NULL,
    `description`             TEXT            NULL,
    `default_environment`     VARCHAR(32)     NOT NULL DEFAULT 'Production',
    `region`                  VARCHAR(64)     NULL,
    `auto_tag_new_apis`       TINYINT(1)      NOT NULL DEFAULT 1,
    `require_delete_approval` TINYINT(1)      NOT NULL DEFAULT 1,
    `created_by`              BIGINT UNSIGNED NULL,
    `created_at`              DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`              DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_workspaces_code` (`code`),
    KEY `idx_workspaces_created_by` (`created_by`),
    CONSTRAINT `chk_workspaces_default_env` CHECK (`default_environment` IN ('Development', 'Testing', 'Staging', 'Production')),
    CONSTRAINT `chk_workspaces_auto_tag` CHECK (`auto_tag_new_apis` IN (0, 1)),
    CONSTRAINT `chk_workspaces_req_del_approval` CHECK (`require_delete_approval` IN (0, 1)),
    CONSTRAINT `fk_workspaces_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. workspace_members
-- Join table assigning users to workspaces with a workspace-scoped role.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `workspace_members` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id` BIGINT UNSIGNED NOT NULL,
    `user_id`      BIGINT UNSIGNED NOT NULL,
    `role_id`      BIGINT UNSIGNED NOT NULL,
    `status`       VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    `invited_by`   BIGINT UNSIGNED NULL,
    `joined_at`    DATETIME(6)     NULL,
    `created_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_workspace_members_ws_user` (`workspace_id`, `user_id`),
    KEY `idx_workspace_members_user` (`user_id`),
    KEY `idx_workspace_members_role` (`role_id`),
    KEY `idx_workspace_members_invited_by` (`invited_by`),
    KEY `idx_workspace_members_ws_status` (`workspace_id`, `status`),
    CONSTRAINT `chk_workspace_members_status` CHECK (`status` IN ('INVITED', 'ACTIVE', 'INACTIVE')),
    CONSTRAINT `fk_workspace_members_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_workspace_members_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_workspace_members_role`
        FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_workspace_members_invited_by`
        FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. projects
-- Logical API groupings within a workspace (e.g. Core Banking, Payments).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `projects` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id` BIGINT UNSIGNED NOT NULL,
    `code`         VARCHAR(32)     NOT NULL,
    `name`         VARCHAR(120)    NOT NULL,
    `description`  TEXT            NULL,
    `owner_name`   VARCHAR(120)    NULL,
    `is_active`    TINYINT(1)      NOT NULL DEFAULT 1,
    `created_by`   BIGINT UNSIGNED NULL,
    `created_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_projects_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_projects_ws_code` (`workspace_id`, `code`),
    UNIQUE KEY `uk_projects_ws_name` (`workspace_id`, `name`),
    KEY `idx_projects_created_by` (`created_by`),
    CONSTRAINT `chk_projects_is_active` CHECK (`is_active` IN (0, 1)),
    CONSTRAINT `fk_projects_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_projects_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. api_environments
-- Environment definitions per workspace (DEV, QA/Testing, STG, PROD).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `api_environments` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id` BIGINT UNSIGNED NOT NULL,
    `name`         VARCHAR(64)     NOT NULL,
    `short_label`  VARCHAR(16)     NOT NULL,
    `base_url`     VARCHAR(500)    NULL,
    `description`  VARCHAR(255)    NULL,
    `is_default`   TINYINT(1)      NOT NULL DEFAULT 0,
    `created_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_api_env_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_api_env_ws_name` (`workspace_id`, `name`),
    UNIQUE KEY `uk_api_env_ws_short` (`workspace_id`, `short_label`),
    CONSTRAINT `chk_api_env_is_default` CHECK (`is_default` IN (0, 1)),
    CONSTRAINT `fk_api_env_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. environment_variables (Blueprint addition for secure env config)
-- Stores environment-specific variables. When is_secret = 1, var_value MUST be
-- encrypted at the application layer or hold a vault reference only.
-- Never log or expose secret values in API responses or audit_logs.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `environment_variables` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`   BIGINT UNSIGNED NOT NULL,
    `environment_id` BIGINT UNSIGNED NOT NULL,
    `var_key`        VARCHAR(120)    NOT NULL,
    `var_value`      TEXT            NULL,
    `is_secret`      TINYINT(1)      NOT NULL DEFAULT 0,
    `description`    VARCHAR(255)    NULL,
    `created_by`     BIGINT UNSIGNED NULL,
    `created_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_env_vars_env_key` (`environment_id`, `var_key`),
    KEY `idx_env_vars_ws_env` (`workspace_id`, `environment_id`),
    KEY `idx_env_vars_created_by` (`created_by`),
    CONSTRAINT `chk_env_vars_is_secret` CHECK (`is_secret` IN (0, 1)),
    CONSTRAINT `fk_env_vars_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_env_vars_environment`
        FOREIGN KEY (`environment_id`) REFERENCES `api_environments` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_env_vars_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. api_endpoints
-- API Registry catalog. default_headers_json & default_query_params_json hold
-- non-secret metadata arrays: [{ "key", "value", "isSecret", "description" }].
-- Sensitive headers (Authorization, Cookie, Set-Cookie, X-Api-Key,
-- Proxy-Authorization) must NEVER be stored in plain text.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `api_endpoints` (
    `id`                        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`              BIGINT UNSIGNED NOT NULL,
    `project_id`                BIGINT UNSIGNED NOT NULL,
    `environment_id`            BIGINT UNSIGNED NOT NULL,
    `name`                      VARCHAR(160)    NOT NULL,
    `description`               TEXT            NULL,
    `http_method`               VARCHAR(10)     NOT NULL,
    `url`                       VARCHAR(500)    NOT NULL,
    `default_headers_json`      JSON            NULL,
    `default_query_params_json` JSON            NULL,
    `health_status`             VARCHAR(20)     NOT NULL DEFAULT 'HEALTHY',
    `is_active`                 TINYINT(1)      NOT NULL DEFAULT 1,
    `monitoring_enabled`        TINYINT(1)      NOT NULL DEFAULT 1,
    `expected_status_code`      SMALLINT UNSIGNED NOT NULL DEFAULT 200,
    `request_timeout_ms`        INT UNSIGNED    NOT NULL DEFAULT 5000,
    `avg_response_time_ms`      INT UNSIGNED    NOT NULL DEFAULT 0,
    `tags_json`                 JSON            NULL,
    `last_checked_at`           DATETIME(6)     NULL,
    `created_by`                BIGINT UNSIGNED NULL,
    `created_at`                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_api_endpoints_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_api_endpoints_unique` (`workspace_id`, `environment_id`, `http_method`, `url`(255)),
    KEY `idx_api_endpoints_ws_project` (`workspace_id`, `project_id`),
    KEY `idx_api_endpoints_ws_env` (`workspace_id`, `environment_id`),
    KEY `idx_api_endpoints_ws_status` (`workspace_id`, `health_status`, `is_active`),
    KEY `idx_api_endpoints_method` (`http_method`),
    KEY `idx_api_endpoints_created_by` (`created_by`),
    CONSTRAINT `chk_api_endpoints_method` CHECK (`http_method` IN ('GET', 'POST', 'PUT', 'PATCH', 'DELETE')),
    CONSTRAINT `chk_api_endpoints_status` CHECK (`health_status` IN ('HEALTHY', 'DEGRADED', 'FAILED', 'INACTIVE')),
    CONSTRAINT `chk_api_endpoints_url_scheme` CHECK (`url` LIKE 'http://%' OR `url` LIKE 'https://%'),
    CONSTRAINT `chk_api_endpoints_http_code` CHECK (`expected_status_code` BETWEEN 100 AND 599),
    CONSTRAINT `chk_api_endpoints_timeout` CHECK (`request_timeout_ms` > 0),
    CONSTRAINT `chk_api_endpoints_is_active` CHECK (`is_active` IN (0, 1)),
    CONSTRAINT `chk_api_endpoints_mon_enabled` CHECK (`monitoring_enabled` IN (0, 1)),
    CONSTRAINT `fk_api_endpoints_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_api_endpoints_project`
        FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_api_endpoints_environment`
        FOREIGN KEY (`environment_id`) REFERENCES `api_environments` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_api_endpoints_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. api_test_cases
-- Contract, latency, status, header, and payload test definitions.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `api_test_cases` (
    `id`                        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`              BIGINT UNSIGNED NOT NULL,
    `api_endpoint_id`           BIGINT UNSIGNED NOT NULL,
    `name`                      VARCHAR(160)    NOT NULL,
    `description`               TEXT            NULL,
    `test_type`                 VARCHAR(40)     NOT NULL,
    `priority`                  VARCHAR(20)     NOT NULL DEFAULT 'MEDIUM',
    `expected_status_code`      SMALLINT UNSIGNED NOT NULL DEFAULT 200,
    `expected_response_time_ms` INT UNSIGNED    NOT NULL DEFAULT 500,
    `request_body`              LONGTEXT        NULL,
    `is_enabled`                TINYINT(1)      NOT NULL DEFAULT 1,
    `last_result`               VARCHAR(20)     NOT NULL DEFAULT 'PENDING',
    `last_executed_at`          DATETIME(6)     NULL,
    `created_by`                BIGINT UNSIGNED NULL,
    `created_at`                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`                DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_test_cases_ws_id` (`workspace_id`, `id`),
    KEY `idx_test_cases_ws_endpoint` (`workspace_id`, `api_endpoint_id`),
    KEY `idx_test_cases_ws_result` (`workspace_id`, `last_result`, `is_enabled`),
    KEY `idx_test_cases_created_by` (`created_by`),
    CONSTRAINT `chk_test_cases_type` CHECK (`test_type` IN (
        'STATUS_CODE_VALIDATION',
        'RESPONSE_TIME_VALIDATION',
        'JSON_FIELD_VALIDATION',
        'RESPONSE_BODY_VALIDATION',
        'HEADER_VALIDATION'
    )),
    CONSTRAINT `chk_test_cases_priority` CHECK (`priority` IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    CONSTRAINT `chk_test_cases_http_code` CHECK (`expected_status_code` BETWEEN 100 AND 599),
    CONSTRAINT `chk_test_cases_resp_time` CHECK (`expected_response_time_ms` > 0),
    CONSTRAINT `chk_test_cases_is_enabled` CHECK (`is_enabled` IN (0, 1)),
    CONSTRAINT `chk_test_cases_last_result` CHECK (`last_result` IN ('PASSED', 'FAILED', 'PENDING')),
    CONSTRAINT `fk_test_cases_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_cases_endpoint`
        FOREIGN KEY (`api_endpoint_id`) REFERENCES `api_endpoints` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_cases_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. test_assertions
-- Reusable assertion rules attached to a test case (8 supported operators).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `test_assertions` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `test_case_id`   BIGINT UNSIGNED NOT NULL,
    `field_path`     VARCHAR(190)    NOT NULL,
    `operator`       VARCHAR(32)     NOT NULL,
    `expected_value` VARCHAR(500)    NULL,
    `sort_order`     INT UNSIGNED    NOT NULL DEFAULT 1,
    `created_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_test_assertions_case_order` (`test_case_id`, `sort_order`),
    CONSTRAINT `chk_test_assertions_operator` CHECK (`operator` IN (
        'EQUALS',
        'NOT_EQUALS',
        'CONTAINS',
        'DOES_NOT_CONTAIN',
        'GREATER_THAN',
        'LESS_THAN',
        'EXISTS',
        'DOES_NOT_EXIST'
    )),
    CONSTRAINT `fk_test_assertions_test_case`
        FOREIGN KEY (`test_case_id`) REFERENCES `api_test_cases` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. test_suites
-- Ordered collections of test cases scoped to a workspace/project/environment.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `test_suites` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`   BIGINT UNSIGNED NOT NULL,
    `project_id`     BIGINT UNSIGNED NOT NULL,
    `environment_id` BIGINT UNSIGNED NOT NULL,
    `name`           VARCHAR(160)    NOT NULL,
    `description`    TEXT            NULL,
    `last_run_at`    DATETIME(6)     NULL,
    `last_result`    VARCHAR(20)     NOT NULL DEFAULT 'PENDING',
    `created_by`     BIGINT UNSIGNED NULL,
    `created_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`     DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_test_suites_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_test_suites_ws_name` (`workspace_id`, `name`),
    KEY `idx_test_suites_project` (`project_id`),
    KEY `idx_test_suites_environment` (`environment_id`),
    KEY `idx_test_suites_created_by` (`created_by`),
    CONSTRAINT `chk_test_suites_last_result` CHECK (`last_result` IN ('PASSED', 'FAILED', 'PENDING')),
    CONSTRAINT `fk_test_suites_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_suites_project`
        FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_suites_environment`
        FOREIGN KEY (`environment_id`) REFERENCES `api_environments` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_suites_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. test_suite_items
-- Ordered junction table mapping test cases into test suites.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `test_suite_items` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `test_suite_id`   BIGINT UNSIGNED NOT NULL,
    `test_case_id`    BIGINT UNSIGNED NOT NULL,
    `execution_order` INT UNSIGNED    NOT NULL,
    `created_at`      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_suite_items_pair` (`test_suite_id`, `test_case_id`),
    UNIQUE KEY `uk_suite_items_order` (`test_suite_id`, `execution_order`),
    KEY `idx_suite_items_test_case` (`test_case_id`),
    CONSTRAINT `chk_suite_items_order` CHECK (`execution_order` > 0),
    CONSTRAINT `fk_suite_items_suite`
        FOREIGN KEY (`test_suite_id`) REFERENCES `test_suites` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_suite_items_test_case`
        FOREIGN KEY (`test_case_id`) REFERENCES `api_test_cases` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 14. test_executions
-- Historical execution runs for standalone test cases or suite runs.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `test_executions` (
    `id`                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`           BIGINT UNSIGNED NOT NULL,
    `test_case_id`           BIGINT UNSIGNED NOT NULL,
    `test_suite_id`          BIGINT UNSIGNED NULL,
    `triggered_by`           BIGINT UNSIGNED NULL,
    `status`                 VARCHAR(20)     NOT NULL,
    `status_code`            SMALLINT UNSIGNED NULL,
    `duration_ms`            INT UNSIGNED    NOT NULL DEFAULT 0,
    `assertion_results_json` JSON            NULL,
    `error_details`          TEXT            NULL,
    `is_simulated`           TINYINT(1)      NOT NULL DEFAULT 0,
    `started_at`             DATETIME(6)     NOT NULL,
    `completed_at`           DATETIME(6)     NULL,
    `created_at`             DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_test_exec_ws_started` (`workspace_id`, `started_at`),
    KEY `idx_test_exec_case_started` (`test_case_id`, `started_at`),
    KEY `idx_test_exec_suite_started` (`test_suite_id`, `started_at`),
    KEY `idx_test_exec_triggered_by` (`triggered_by`),
    CONSTRAINT `chk_test_exec_status` CHECK (`status` IN ('PASSED', 'FAILED', 'ERROR', 'STOPPED')),
    CONSTRAINT `chk_test_exec_simulated` CHECK (`is_simulated` IN (0, 1)),
    CONSTRAINT `fk_test_exec_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_exec_test_case`
        FOREIGN KEY (`test_case_id`) REFERENCES `api_test_cases` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_exec_test_suite`
        FOREIGN KEY (`test_suite_id`) REFERENCES `test_suites` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT `fk_test_exec_triggered_by`
        FOREIGN KEY (`triggered_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 15. monitoring_configs
-- 1:1 synthetic monitoring configuration per API endpoint.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `monitoring_configs` (
    `id`                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`         BIGINT UNSIGNED NOT NULL,
    `api_endpoint_id`      BIGINT UNSIGNED NOT NULL,
    `monitoring_name`      VARCHAR(180)    NOT NULL,
    `check_interval`       VARCHAR(10)     NOT NULL DEFAULT '5m',
    `request_timeout_ms`   INT UNSIGNED    NOT NULL DEFAULT 5000,
    `expected_status_code` SMALLINT UNSIGNED NOT NULL DEFAULT 200,
    `retry_count`          TINYINT UNSIGNED NOT NULL DEFAULT 2,
    `alert_threshold_ms`   INT UNSIGNED    NOT NULL DEFAULT 400,
    `health_status`        VARCHAR(20)     NOT NULL DEFAULT 'HEALTHY',
    `is_enabled`           TINYINT(1)      NOT NULL DEFAULT 1,
    `uptime_percent`       DECIMAL(5,2)    NOT NULL DEFAULT 100.00,
    `last_checked_at`      DATETIME(6)     NULL,
    `last_success_at`      DATETIME(6)     NULL,
    `last_failure_at`      DATETIME(6)     NULL,
    `next_run_at`          DATETIME(6)     NULL,
    `created_by`           BIGINT UNSIGNED NULL,
    `created_at`           DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`           DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_mon_configs_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_mon_configs_endpoint` (`api_endpoint_id`),
    KEY `idx_mon_configs_ws_enabled_next` (`workspace_id`, `is_enabled`, `next_run_at`),
    KEY `idx_mon_configs_created_by` (`created_by`),
    CONSTRAINT `chk_mon_configs_interval` CHECK (`check_interval` IN ('1m', '5m', '10m', '15m', '30m', '1h')),
    CONSTRAINT `chk_mon_configs_health` CHECK (`health_status` IN ('HEALTHY', 'DEGRADED', 'DOWN', 'PAUSED')),
    CONSTRAINT `chk_mon_configs_http_code` CHECK (`expected_status_code` BETWEEN 100 AND 599),
    CONSTRAINT `chk_mon_configs_uptime` CHECK (`uptime_percent` >= 0.00 AND `uptime_percent` <= 100.00),
    CONSTRAINT `chk_mon_configs_is_enabled` CHECK (`is_enabled` IN (0, 1)),
    CONSTRAINT `fk_mon_configs_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_mon_configs_endpoint`
        FOREIGN KEY (`api_endpoint_id`) REFERENCES `api_endpoints` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_mon_configs_created_by`
        FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 16. monitoring_results
-- Time-series synthetic probe check results.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `monitoring_results` (
    `id`                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `monitoring_config_id` BIGINT UNSIGNED NOT NULL,
    `api_endpoint_id`      BIGINT UNSIGNED NOT NULL,
    `status_code`          SMALLINT UNSIGNED NULL,
    `response_time_ms`     INT UNSIGNED    NOT NULL DEFAULT 0,
    `result_status`        VARCHAR(20)     NOT NULL,
    `error_message`        TEXT            NULL,
    `is_simulated`         TINYINT(1)      NOT NULL DEFAULT 0,
    `checked_at`           DATETIME(6)     NOT NULL,
    `created_at`           DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_mon_results_config_checked` (`monitoring_config_id`, `checked_at`),
    KEY `idx_mon_results_endpoint_checked` (`api_endpoint_id`, `checked_at`),
    KEY `idx_mon_results_status_checked` (`result_status`, `checked_at`),
    CONSTRAINT `chk_mon_results_status` CHECK (`result_status` IN ('HEALTHY', 'DEGRADED', 'DOWN')),
    CONSTRAINT `chk_mon_results_simulated` CHECK (`is_simulated` IN (0, 1)),
    CONSTRAINT `fk_mon_results_config`
        FOREIGN KEY (`monitoring_config_id`) REFERENCES `monitoring_configs` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_mon_results_endpoint`
        FOREIGN KEY (`api_endpoint_id`) REFERENCES `api_endpoints` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 17. incidents
-- Incident lifecycle, triage ownership, linked evidence, and resolution stats.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `incidents` (
    `id`                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `incident_code`        VARCHAR(32)     NOT NULL,
    `workspace_id`         BIGINT UNSIGNED NOT NULL,
    `api_endpoint_id`      BIGINT UNSIGNED NOT NULL,
    `monitoring_result_id` BIGINT UNSIGNED NULL,
    `test_execution_id`    BIGINT UNSIGNED NULL,
    `title`                VARCHAR(200)    NOT NULL,
    `description`          TEXT            NULL,
    `severity`             VARCHAR(20)     NOT NULL,
    `status`               VARCHAR(20)     NOT NULL DEFAULT 'OPEN',
    `assignee_id`          BIGINT UNSIGNED NULL,
    `reported_by`          BIGINT UNSIGNED NULL,
    `error_status_code`    SMALLINT UNSIGNED NULL,
    `error_message`        TEXT            NULL,
    `acknowledged_at`      DATETIME(6)     NULL,
    `resolved_at`          DATETIME(6)     NULL,
    `resolution_minutes`   INT UNSIGNED    NULL,
    `resolution_summary`   TEXT            NULL,
    `created_at`           DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at`           DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_incidents_ws_id` (`workspace_id`, `id`),
    UNIQUE KEY `uk_incidents_code` (`incident_code`),
    KEY `idx_incidents_ws_status_sev` (`workspace_id`, `status`, `severity`),
    KEY `idx_incidents_endpoint` (`api_endpoint_id`),
    KEY `idx_incidents_mon_result` (`monitoring_result_id`),
    KEY `idx_incidents_test_exec` (`test_execution_id`),
    KEY `idx_incidents_assignee` (`assignee_id`),
    KEY `idx_incidents_reported_by` (`reported_by`),
    KEY `idx_incidents_created_at` (`created_at`),
    CONSTRAINT `chk_incidents_severity` CHECK (`severity` IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    CONSTRAINT `chk_incidents_status` CHECK (`status` IN ('OPEN', 'INVESTIGATING', 'IDENTIFIED', 'MONITORING', 'RESOLVED')),
    CONSTRAINT `fk_incidents_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_incidents_endpoint`
        FOREIGN KEY (`api_endpoint_id`) REFERENCES `api_endpoints` (`id`)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_incidents_mon_result`
        FOREIGN KEY (`monitoring_result_id`) REFERENCES `monitoring_results` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT `fk_incidents_test_exec`
        FOREIGN KEY (`test_execution_id`) REFERENCES `test_executions` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT `fk_incidents_assignee`
        FOREIGN KEY (`assignee_id`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT `fk_incidents_reported_by`
        FOREIGN KEY (`reported_by`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 18. incident_updates (Blueprint addition for notes & timeline history)
-- Chronological incident timeline events and internal investigation notes.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `incident_updates` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`    BIGINT UNSIGNED NOT NULL,
    `incident_id`     BIGINT UNSIGNED NOT NULL,
    `author_user_id`  BIGINT UNSIGNED NULL,
    `update_type`     VARCHAR(24)     NOT NULL,
    `previous_status` VARCHAR(20)     NULL,
    `new_status`      VARCHAR(20)     NULL,
    `note_text`       TEXT            NOT NULL,
    `is_internal`     TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at`      DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_incident_updates_inc_created` (`incident_id`, `created_at`),
    KEY `idx_incident_updates_ws_created` (`workspace_id`, `created_at`),
    KEY `idx_incident_updates_author` (`author_user_id`),
    CONSTRAINT `chk_incident_updates_type` CHECK (`update_type` IN (
        'CREATED',
        'STATUS_CHANGED',
        'ASSIGNED',
        'SEVERITY_CHANGED',
        'COMMENT',
        'RESOLVED',
        'REOPENED'
    )),
    CONSTRAINT `chk_incident_updates_internal` CHECK (`is_internal` IN (0, 1)),
    CONSTRAINT `fk_incident_updates_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_incident_updates_incident`
        FOREIGN KEY (`incident_id`) REFERENCES `incidents` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_incident_updates_author`
        FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 19. notifications
-- In-app user notifications scoped by workspace and optionally linked to incident.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id` BIGINT UNSIGNED NOT NULL,
    `user_id`      BIGINT UNSIGNED NOT NULL,
    `incident_id`  BIGINT UNSIGNED NULL,
    `title`        VARCHAR(200)    NOT NULL,
    `message`      TEXT            NOT NULL,
    `severity`     VARCHAR(20)     NOT NULL DEFAULT 'INFO',
    `is_read`      TINYINT(1)      NOT NULL DEFAULT 0,
    `read_at`      DATETIME(6)     NULL,
    `created_at`   DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_notifications_user_read_created` (`user_id`, `is_read`, `created_at`),
    KEY `idx_notifications_ws_created` (`workspace_id`, `created_at`),
    KEY `idx_notifications_incident` (`incident_id`),
    CONSTRAINT `chk_notifications_severity` CHECK (`severity` IN ('CRITICAL', 'WARNING', 'INFO', 'SUCCESS')),
    CONSTRAINT `chk_notifications_is_read` CHECK (`is_read` IN (0, 1)),
    CONSTRAINT `fk_notifications_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_notifications_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT `fk_notifications_incident`
        FOREIGN KEY (`incident_id`) REFERENCES `incidents` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 20. audit_logs
-- Immutable audit trail of user and system actions. Never log sensitive headers,
-- passwords, refresh tokens, or secret environment variable values.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `workspace_id`  BIGINT UNSIGNED NULL,
    `actor_user_id` BIGINT UNSIGNED NULL,
    `action`        VARCHAR(80)     NOT NULL,
    `entity_type`   VARCHAR(60)     NOT NULL,
    `entity_id`     VARCHAR(64)     NULL,
    `summary`       VARCHAR(255)    NOT NULL,
    `details_json`  JSON            NULL,
    `ip_address`    VARCHAR(45)     NULL,
    `created_at`    DATETIME(6)     NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (`id`),
    KEY `idx_audit_logs_ws_created` (`workspace_id`, `created_at`),
    KEY `idx_audit_logs_entity` (`entity_type`, `entity_id`),
    KEY `idx_audit_logs_actor_created` (`actor_user_id`, `created_at`),
    CONSTRAINT `fk_audit_logs_workspace`
        FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT `fk_audit_logs_actor`
        FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`)
        ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
