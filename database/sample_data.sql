-- ============================================================================
-- APIGUARD Canonical Fictional Sample Data (MySQL 8.0+) — 25 Tables
-- ============================================================================
-- Database : apiguard (matches backend application.properties default)
-- Schema   : Matches backend/src/main/resources/db/migration/V1 + V2 exactly
-- PKs      : VARCHAR(36) UUID strings
-- Roles    : References the 4 canonical roles seeded in V1__initial_schema.sql:
--              ADMIN       = 00000000-0000-0000-0000-000000000001
--              TEAM_LEAD   = 00000000-0000-0000-0000-000000000002
--              DEVELOPER   = 00000000-0000-0000-0000-000000000003
--              QA_ENGINEER = 00000000-0000-0000-0000-000000000004
--
-- SECURITY NOTICE:
--   - Fictional demo records ONLY (.internal domains).
--   - ZERO real passwords, JWTs, API keys, or cloud credentials.
--   - password_hash values are NON-FUNCTIONAL placeholder strings.
--   - token_hash values are fictional placeholder hex strings.
--   - api_environments.variables_json & headers_json contain NO plain-text secrets.
--   - Do NOT execute against apiguard_test or production databases.
--   - Safe & idempotent: uses INSERT IGNORE INTO on all 25 tables.
-- ============================================================================

USE apiguard;

-- 1. roles (same 4 canonical roles already seeded in V1__initial_schema.sql)
INSERT IGNORE INTO roles (id, name, description) VALUES
('00000000-0000-0000-0000-000000000001', 'ADMIN',       'Full platform and workspace administration'),
('00000000-0000-0000-0000-000000000002', 'TEAM_LEAD',   'Manage workspaces, team members, monitoring, and incidents'),
('00000000-0000-0000-0000-000000000003', 'DEVELOPER',   'Manage APIs, run explorer requests, and resolve incidents'),
('00000000-0000-0000-0000-000000000004', 'QA_ENGINEER', 'Create and execute test cases, test suites, and view monitoring');

-- 2. users (fictional accounts; non-functional placeholder hashes)
INSERT IGNORE INTO users (id, full_name, email, password_hash, role_id, active, job_title, timezone, last_login_at) VALUES
('10000000-0000-0000-0000-000000000001', 'Thavisha Perera',      'thavisha.perera@apiguardian-demo.internal', '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000001', '00000000-0000-0000-0000-000000000001', 1, 'Lead Frontend Engineer', 'Asia/Colombo', '2026-12-24 04:55:00.000'),
('10000000-0000-0000-0000-000000000002', 'Dinithi Jayawardena',  'dinithi.j@apiguardian-demo.internal',       '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000002', '00000000-0000-0000-0000-000000000002', 1, 'SRE Lead',               'Asia/Colombo', '2026-12-24 04:42:00.000'),
('10000000-0000-0000-0000-000000000003', 'Ruwan Wickramasinghe', 'ruwan.w@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000003', '00000000-0000-0000-0000-000000000003', 1, 'Backend Engineer',       'Asia/Colombo', '2026-12-24 03:30:00.000'),
('10000000-0000-0000-0000-000000000004', 'Amaya Senanayake',     'amaya.s@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000004', '00000000-0000-0000-0000-000000000004', 1, 'QA Automation Lead',     'Asia/Colombo', '2026-12-24 03:58:00.000');

-- 3. refresh_tokens (fictional hash placeholders only)
INSERT IGNORE INTO refresh_tokens (id, user_id, token_hash, family_id, expires_at, revoked, user_agent, ip_address) VALUES
('11000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '0000000000000000000000000000000000000000000000000000000000000001', '11100000-0000-0000-0000-000000000001', '2027-01-24 04:55:00.000', 0, 'Chrome on Windows 11 (demo)', '192.0.2.10'),
('11000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '0000000000000000000000000000000000000000000000000000000000000002', '11100000-0000-0000-0000-000000000002', '2027-01-24 04:42:00.000', 0, 'Edge on Windows 11 (demo)',   '192.0.2.11');

-- 4. workspaces
INSERT IGNORE INTO workspaces (id, name, slug, description, owner_id, default_environment, settings_json) VALUES
('20000000-0000-0000-0000-000000000001', 'Core Banking APIs',   'core-banking-apis',   'Primary workspace for core banking REST APIs and SLA monitoring.', '10000000-0000-0000-0000-000000000001', 'production', JSON_OBJECT('autoTagNewApis', true, 'requireDeleteApproval', true)),
('20000000-0000-0000-0000-000000000002', 'Payments & Checkout', 'payments-checkout',   'Payment gateway, authorization, settlement, and refund endpoints.', '10000000-0000-0000-0000-000000000002', 'production', JSON_OBJECT('autoTagNewApis', true, 'requireDeleteApproval', true));

-- 5. workspace_members
INSERT IGNORE INTO workspace_members (id, workspace_id, user_id, role_id, status, invited_by) VALUES
('21000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'ACTIVE', '10000000-0000-0000-0000-000000000001'),
('21000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 'ACTIVE', '10000000-0000-0000-0000-000000000001'),
('21000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'ACTIVE', '10000000-0000-0000-0000-000000000001'),
('21000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'ACTIVE', '10000000-0000-0000-0000-000000000002');

-- 6. projects
INSERT IGNORE INTO projects (id, workspace_id, name, slug, description, created_by) VALUES
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Core Banking',        'core-banking',        'Account balances, KYC, and FX reference rates.',           '10000000-0000-0000-0000-000000000001'),
('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'Payments & Checkout', 'payments-checkout',   'Payment capture, refunds, and merchant settlements.',       '10000000-0000-0000-0000-000000000002');

-- 7. api_environments (variables_json contains NO secrets)
INSERT IGNORE INTO api_environments (id, workspace_id, project_id, name, base_url, variables_json, is_default) VALUES
('31000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Production', 'https://api.apiguardian-demo.internal', JSON_OBJECT('apiVersion', 'v2', 'defaultTimeoutMs', 3000), 1),
('31000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Staging',    'https://stg-api.apiguardian-demo.internal', JSON_OBJECT('apiVersion', 'v2', 'defaultTimeoutMs', 5000), 0),
('31000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'Production', 'https://pay.apiguardian-demo.internal', JSON_OBJECT('currency', 'USD', 'defaultTimeoutMs', 5000), 1);

-- 8. api_endpoints (NO plaintext Authorization / Cookie / X-Api-Key headers)
INSERT IGNORE INTO api_endpoints (id, workspace_id, project_id, environment_id, name, description, method, base_url, path, headers_json, query_params_json, monitoring_enabled, timeout_ms, expected_status, tags, created_by) VALUES
('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '31000000-0000-0000-0000-000000000001', 'Get Account Balance Summary',   'Returns real-time ledger and available balance.', 'GET',  'https://api.apiguardian-demo.internal', '/v2/accounts/{accountId}/balance', JSON_OBJECT('Accept', 'application/json'), JSON_OBJECT('includePending', 'true'), 1, 3000, 200, 'accounts,sla-gold',  '10000000-0000-0000-0000-000000000001'),
('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '31000000-0000-0000-0000-000000000003', 'Capture Payment Authorization', 'Captures an authorized payment hold.',            'POST', 'https://pay.apiguardian-demo.internal', '/v3/payments/capture',             JSON_OBJECT('Content-Type', 'application/json', 'Accept', 'application/json'), NULL, 1, 5000, 200, 'payments,critical', '10000000-0000-0000-0000-000000000002'),
('40000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '31000000-0000-0000-0000-000000000003', 'Process Order Refund',          'Initiates full or partial refund.',               'POST', 'https://pay.apiguardian-demo.internal', '/v2/payments/refunds',             JSON_OBJECT('Content-Type', 'application/json'), NULL, 1, 6000, 200, 'refunds,checkout',   '10000000-0000-0000-0000-000000000003');

-- 9. api_test_cases
INSERT IGNORE INTO api_test_cases (id, workspace_id, api_endpoint_id, name, description, http_method, request_url, expected_status, timeout_ms, enabled, created_by) VALUES
('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'Verify Balance Returns 200',       'Checks HTTP 200 and currency field.', 'GET',  'https://api.apiguardian-demo.internal/v2/accounts/1001/balance', 200, 3000, 1, '10000000-0000-0000-0000-000000000001'),
('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', 'Capture Payment Latency Under SLA', 'Checks payment SLA under 400 ms.',   'POST', 'https://pay.apiguardian-demo.internal/v3/payments/capture',      200, 4000, 1, '10000000-0000-0000-0000-000000000004');

-- 10. test_assertions
INSERT IGNORE INTO test_assertions (id, test_case_id, assertion_type, field_path, operator, expected_value) VALUES
('51000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'STATUS_CODE',   'status_code',      'EQUALS',    '200'),
('51000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 'RESPONSE_TIME', 'response_time_ms', 'LESS_THAN', '400');

-- 11. test_suites
INSERT IGNORE INTO test_suites (id, workspace_id, project_id, name, description, stop_on_failure, created_by) VALUES
('52000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Core Banking Daily Health',      'Daily smoke & contract checks.', 0, '10000000-0000-0000-0000-000000000001'),
('52000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'Payment Gateway Contract Suite', 'Payment SLA and capture checks.', 1, '10000000-0000-0000-0000-000000000004');

-- 12. test_suite_items
INSERT IGNORE INTO test_suite_items (id, test_suite_id, test_case_id, execution_order) VALUES
('53000000-0000-0000-0000-000000000001', '52000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 1),
('53000000-0000-0000-0000-000000000002', '52000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 1);

-- 13. test_executions
INSERT IGNORE INTO test_executions (id, workspace_id, test_case_id, test_suite_id, api_endpoint_id, triggered_by, status, total_tests, passed_tests, failed_tests, http_status, response_time_ms, assertion_results_json, error_message, executed_at) VALUES
('54000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '52000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'PASSED', 1, 1, 0, 200, 118, JSON_ARRAY(JSON_OBJECT('field','status_code','passed',true)), NULL, '2026-12-24 04:40:00.000'),
('54000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', '52000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'FAILED', 1, 0, 1, 504, 684, JSON_ARRAY(JSON_OBJECT('field','response_time_ms','passed',false)), 'Simulated latency breach (684 ms > 400 ms).', '2026-12-24 04:36:00.000');

-- 14. monitoring_configs
INSERT IGNORE INTO monitoring_configs (id, workspace_id, api_endpoint_id, interval_code, interval_seconds, timeout_ms, expected_status, failure_threshold, consecutive_failures, enabled, paused, last_status, last_response_time_ms, last_checked_at) VALUES
('60000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '5m', 300, 3000, 200, 3, 0, 1, 0, 'HEALTHY',  92, '2026-12-24 04:41:00.000'),
('60000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '1m',  60, 5000, 200, 3, 3, 1, 0, 'DOWN',    684, '2026-12-24 04:40:00.000');

-- 15. monitoring_results
INSERT IGNORE INTO monitoring_results (id, workspace_id, monitoring_config_id, api_endpoint_id, status_code, response_time_ms, success, error_message, response_size_bytes, checked_at) VALUES
('61000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 200,  92, 1, NULL, 512, '2026-12-24 04:41:00.000'),
('61000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', 504, 684, 0, 'Simulated gateway timeout.', 128, '2026-12-24 04:40:00.000');

-- 16. incidents
INSERT IGNORE INTO incidents (id, workspace_id, api_endpoint_id, title, description, severity, status, source, assigned_to, reported_by, acknowledged_at) VALUES
('70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', 'Elevated P95 latency on POST /v3/payments/capture', 'Three consecutive probe checks exceeded SLA latency.', 'CRITICAL', 'INVESTIGATING', 'MONITORING', '10000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '2026-12-24 04:18:00.000');

-- 17. notifications
INSERT IGNORE INTO notifications (id, workspace_id, user_id, type, title, message, reference_type, reference_id, is_read) VALUES
('80000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'INCIDENT', 'Latency spike detected on Payment Gateway v3', 'P95 response time crossed 500 ms threshold.', 'incident', '70000000-0000-0000-0000-000000000001', 0);

-- 18. audit_logs (never store credentials or sensitive headers)
INSERT IGNORE INTO audit_logs (id, workspace_id, user_id, action, resource_type, resource_id, details_json, ip_address, user_agent) VALUES
('90000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'WORKSPACE_CREATED', 'workspace', '20000000-0000-0000-0000-000000000001', JSON_OBJECT('slug', 'core-banking-apis'), '192.0.2.10', 'Demo Client');

-- 19. explorer_collections (V2)
INSERT IGNORE INTO explorer_collections (id, workspace_id, name, description, created_by) VALUES
('a0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Core Banking Requests', 'Saved read-only sample requests for local exploration.', '10000000-0000-0000-0000-000000000001');

-- 20. explorer_history (V2)
INSERT IGNORE INTO explorer_history (id, workspace_id, collection_id, user_id, name, method, url, headers_json, response_status, response_time_ms) VALUES
('a1000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Get Balance Check', 'GET', 'https://api.apiguardian-demo.internal/v2/accounts/1001/balance', JSON_OBJECT('Accept', 'application/json'), 200, 92);

-- 21. incident_comments (V2)
INSERT IGNORE INTO incident_comments (id, incident_id, user_id, comment, is_system_event) VALUES
('71000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'Reviewing simulated pool metrics during peak settlement window.', 0);

-- 22. incident_timeline (V2)
INSERT IGNORE INTO incident_timeline (id, incident_id, actor_id, event_type, message, old_value, new_value) VALUES
('72000000-0000-0000-0000-000000000001', '70000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'STATUS_CHANGED', 'Status moved from OPEN to INVESTIGATING.', 'OPEN', 'INVESTIGATING');

-- 23. workspace_invitations (V2; fictional placeholder token hash)
INSERT IGNORE INTO workspace_invitations (id, workspace_id, email, role_id, invited_by, token_hash, status, expires_at) VALUES
('22000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'isha.karunaratne@example.internal', '00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '0000000000000000000000000000000000000000000000000000000000000099', 'PENDING', '2027-01-10 00:00:00.000');

-- 24. notification_preferences (V2)
INSERT IGNORE INTO notification_preferences (id, workspace_id, user_id, email_enabled, incident_alerts, monitoring_alerts, test_failure_alerts, weekly_report_enabled) VALUES
('81000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1, 1, 1, 1, 0),
('81000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 1, 1, 1, 1, 1);

-- 25. generated_reports (V2)
INSERT IGNORE INTO generated_reports (id, workspace_id, name, report_type, format, period_start, period_end, summary_json, generated_by, file_size_bytes) VALUES
('b0000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Weekly SLA Summary (Demo)', 'SLA_SUMMARY', 'CSV', '2026-12-17 00:00:00.000', '2026-12-24 00:00:00.000', JSON_OBJECT('uptimePercent', 99.93, 'incidents', 0), '10000000-0000-0000-0000-000000000001', 2048);
