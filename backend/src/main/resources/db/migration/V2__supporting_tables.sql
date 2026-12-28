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
