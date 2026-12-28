-- ============================================================================
-- APIGUARD Sample Test Data (MySQL 8.0+)
-- ============================================================================
-- Database : apiguard_db
-- Purpose  : Fictional, deterministic seed records aligned with APIGUARD's
--            frontend mock datasets for local development & MySQL Workbench.
--
-- SECURITY NOTICE:
--   - Contains ZERO real passwords, API keys, JWTs, or cloud credentials.
--   - users.password_hash values are clearly marked NON-FUNCTIONAL placeholders
--     (NOT valid login passwords). Spring Boot must generate real BCrypt/Argon2
--     hashes at runtime or via a dedicated secure bootstrap flow.
--   - refresh_tokens.token_hash values are fictional 64-char hex placeholders.
--   - environment_variables with is_secret = 1 store placeholder vault refs only.
--   - api_endpoints.default_headers_json contains NO Authorization, Cookie,
--     Set-Cookie, X-Api-Key, or Proxy-Authorization plaintext values.
-- ============================================================================

USE `apiguard_db`;

-- ----------------------------------------------------------------------------
-- 1. roles (5 RBAC roles)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `roles` (`id`, `name`, `description`, `permissions_json`, `is_system`) VALUES
(1, 'ADMIN',     'Full administrative control across workspace modules and settings.',
    JSON_OBJECT('dashboard','manage','registry','manage','explorer','manage','testing','manage','monitoring','manage','incidents','manage','analytics','manage','reports','manage','team','manage','settings','manage'), 1),
(2, 'TEAM_LEAD', 'Manages APIs, tests, monitoring, incidents, and reports; cannot modify workspace settings.',
    JSON_OBJECT('dashboard','manage','registry','manage','explorer','manage','testing','manage','monitoring','manage','incidents','manage','analytics','manage','reports','manage','team','edit','settings','view'), 1),
(3, 'DEVELOPER', 'Creates and edits API registry records, explorer requests, tests, and incidents.',
    JSON_OBJECT('dashboard','view','registry','edit','explorer','delete','testing','edit','monitoring','view','incidents','edit','analytics','view','reports','view','team','view','settings','view'), 1),
(4, 'TESTER',    'Builds and runs test cases, manages incident triage, and exports reports.',
    JSON_OBJECT('dashboard','view','registry','view','explorer','create','testing','edit','monitoring','view','incidents','edit','analytics','view','reports','create','team','view','settings','view'), 1),
(5, 'VIEWER',    'Read-only access across dashboards, registry, monitoring, and reports.',
    JSON_OBJECT('dashboard','view','registry','view','explorer','view','testing','view','monitoring','view','incidents','view','analytics','view','reports','view','team','view','settings','view'), 1);

-- ----------------------------------------------------------------------------
-- 2. users (fictional demo accounts; placeholder hashes only)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `users` (`id`, `full_name`, `email`, `password_hash`, `initials`, `job_title`, `timezone`, `status`, `last_active_at`) VALUES
(1, 'Thavisha Perera',       'thavisha.perera@apiguardian-demo.internal', '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000001', 'TP', 'Lead Frontend Engineer', 'Asia/Colombo', 'ACTIVE',   '2026-12-24 04:55:00.000000'),
(2, 'Dinithi Jayawardena',   'dinithi.j@apiguardian-demo.internal',       '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000002', 'DJ', 'SRE Lead',               'Asia/Colombo', 'ACTIVE',   '2026-12-24 04:42:00.000000'),
(3, 'Kasun Fernando',        'kasun.f@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000003', 'KF', 'Platform Architect',     'Asia/Colombo', 'ACTIVE',   '2026-12-24 04:30:00.000000'),
(4, 'Amaya Senanayake',      'amaya.s@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000004', 'AS', 'QA Automation Lead',     'Asia/Colombo', 'ACTIVE',   '2026-12-24 03:58:00.000000'),
(5, 'Ruwan Wickramasinghe',  'ruwan.w@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000005', 'RW', 'Backend Engineer',       'Asia/Colombo', 'ACTIVE',   '2026-12-24 02:20:00.000000'),
(6, 'Nimal Silva',           'nimal.s@apiguardian-demo.internal',         '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000006', 'NS', 'API Developer',          'Asia/Colombo', 'ACTIVE',   '2026-12-23 18:10:00.000000'),
(7, 'Sanduni De Silva',      'sanduni.d@apiguardian-demo.internal',       '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000007', 'SD', 'QA Engineer',            'Asia/Colombo', 'INACTIVE', '2026-12-10 14:15:00.000000'),
(8, 'Chathura Bandara',      'chathura.b@apiguardian-demo.internal',      '$2a$10$PLACEHOLDER_NOT_FOR_LOGIN_000000000000000000000000008', 'CB', 'Product Analyst',        'Asia/Colombo', 'ACTIVE',   '2026-12-23 11:05:00.000000');

-- ----------------------------------------------------------------------------
-- 3. refresh_tokens (fictional SHA-256 placeholder hashes only)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `refresh_tokens` (`id`, `user_id`, `token_hash`, `device_info`, `expires_at`, `revoked_at`) VALUES
(1, 1, '0000000000000000000000000000000000000000000000000000000000000001', 'Chrome on Windows 11 (demo)', '2027-01-24 04:55:00.000000', NULL),
(2, 2, '0000000000000000000000000000000000000000000000000000000000000002', 'Edge on Windows 11 (demo)',   '2027-01-24 04:42:00.000000', NULL);

-- ----------------------------------------------------------------------------
-- 4. workspaces
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `workspaces` (`id`, `code`, `name`, `description`, `default_environment`, `region`, `auto_tag_new_apis`, `require_delete_approval`, `created_by`) VALUES
(1, 'ws-prod-core', 'Core Banking APIs',    'Primary workspace for core banking REST APIs, SLA tracking, and automated contract suites.', 'Production', 'ap-southeast-1', 1, 1, 1),
(2, 'ws-payments',  'Payments & Checkout',  'Payment gateway, authorization, settlement, and refund endpoints.',                        'Production', 'us-east-1',      1, 1, 2),
(3, 'ws-staging',   'Platform Staging',     'Pre-production validation workspace for QA and release readiness checks.',                   'Staging',    'eu-central-1',   1, 0, 3);

-- ----------------------------------------------------------------------------
-- 5. workspace_members
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `workspace_members` (`id`, `workspace_id`, `user_id`, `role_id`, `status`, `invited_by`, `joined_at`) VALUES
(1, 1, 1, 1, 'ACTIVE',   1, '2026-01-12 09:00:00.000000'),
(2, 1, 3, 1, 'ACTIVE',   1, '2026-02-18 10:15:00.000000'),
(3, 1, 6, 3, 'ACTIVE',   1, '2026-05-14 08:00:00.000000'),
(4, 1, 8, 5, 'ACTIVE',   3, '2026-09-01 10:00:00.000000'),
(5, 2, 2, 2, 'ACTIVE',   1, '2026-02-04 08:30:00.000000'),
(6, 2, 5, 3, 'ACTIVE',   2, '2026-04-10 09:45:00.000000'),
(7, 3, 4, 4, 'ACTIVE',   1, '2026-03-22 11:00:00.000000'),
(8, 3, 7, 4, 'INACTIVE', 3, '2026-07-08 09:30:00.000000');

-- ----------------------------------------------------------------------------
-- 6. projects
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `projects` (`id`, `workspace_id`, `code`, `name`, `description`, `owner_name`, `is_active`, `created_by`) VALUES
(1, 1, 'CBNK',  'Core Banking',         'Account balances, KYC verification, standing transfers, and FX rates.', 'Platform Core Squad',    1, 1),
(2, 1, 'IAM',   'Identity & Access',    'OAuth2 token issuance, session cleanup, and signing key rotation.',     'Security Platform Team', 1, 3),
(3, 1, 'NOTIF', 'Notifications Hub',    'Partner webhook subscriptions, preferences, and SMS alerts.',           'Messaging Team',         1, 6),
(4, 1, 'RISK',  'Risk & Analytics',     'Real-time fraud scoring and daily audit metric exports.',               'Data Engineering',       1, 3),
(5, 2, 'PAY',   'Payments & Checkout',  'Payment capture, order refunds, and merchant settlement batches.',      'Payments Engineering',   1, 2);

-- ----------------------------------------------------------------------------
-- 7. api_environments
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `api_environments` (`id`, `workspace_id`, `name`, `short_label`, `base_url`, `description`, `is_default`) VALUES
(1, 1, 'Development', 'DEV',  'https://dev-api.apiguardian-demo.internal', 'Local and feature branch integration endpoints',       0),
(2, 1, 'Testing',     'QA',   'https://qa-api.apiguardian-demo.internal',  'Automated contract and regression testing environment', 0),
(3, 1, 'Staging',     'STG',  'https://stg-api.apiguardian-demo.internal', 'Pre-production mirror for release validation',          0),
(4, 1, 'Production',  'PROD', 'https://api.apiguardian-demo.internal',     'Live customer-facing enterprise endpoints',             1),
(5, 2, 'Staging',     'STG',  'https://stg-pay.apiguardian-demo.internal', 'Payments pre-production validation environment',        0),
(6, 2, 'Production',  'PROD', 'https://pay.apiguardian-demo.internal',     'Payments live production environment',                  1);

-- ----------------------------------------------------------------------------
-- 8. environment_variables (NO real secrets; placeholder refs when is_secret=1)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `environment_variables` (`id`, `workspace_id`, `environment_id`, `var_key`, `var_value`, `is_secret`, `description`, `created_by`) VALUES
(1, 1, 4, 'API_VERSION',          'v2',                                 0, 'Default Core Banking API version segment.',           1),
(2, 1, 4, 'DEFAULT_TIMEOUT_MS',   '3000',                               0, 'Default HTTP timeout for read endpoints.',            1),
(3, 1, 4, 'SERVICE_AUTH_REF',     'VAULT_PLACEHOLDER_NOT_A_REAL_KEY',   1, 'Vault reference placeholder (never store raw keys).', 3),
(4, 2, 6, 'SETTLEMENT_CURRENCY',  'USD',                                0, 'Default settlement reporting currency.',              2),
(5, 2, 6, 'GATEWAY_SIGNING_REF',  'VAULT_PLACEHOLDER_NOT_A_REAL_SECRET',1, 'Placeholder reference for future secret vault.',      2);

-- ----------------------------------------------------------------------------
-- 9. api_endpoints (NO plaintext Authorization / Cookie / X-Api-Key headers)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `api_endpoints` (
    `id`, `workspace_id`, `project_id`, `environment_id`, `name`, `description`,
    `http_method`, `url`, `default_headers_json`, `default_query_params_json`,
    `health_status`, `is_active`, `monitoring_enabled`, `expected_status_code`,
    `request_timeout_ms`, `avg_response_time_ms`, `tags_json`, `last_checked_at`, `created_by`
) VALUES
(1, 2, 5, 6, 'Capture Payment Authorization',
    'Captures a previously authorized payment hold and settles the ledger entry.',
    'POST', 'https://pay.apiguardian-demo.internal/v3/payments/capture',
    JSON_ARRAY(JSON_OBJECT('key','Content-Type','value','application/json','isSecret',false), JSON_OBJECT('key','Accept','value','application/json','isSecret',false)),
    JSON_ARRAY(),
    'FAILED', 1, 1, 200, 5000, 684, JSON_ARRAY('payments','pci','critical'), '2026-12-24 04:40:00.000000', 2),

(2, 1, 1, 4, 'Get Account Balance Summary',
    'Returns real-time ledger and available balance figures for a given customer account.',
    'GET', 'https://api.apiguardian-demo.internal/v2/accounts/{accountId}/balance',
    JSON_ARRAY(JSON_OBJECT('key','Accept','value','application/json','isSecret',false)),
    JSON_ARRAY(JSON_OBJECT('key','includePending','value','true','isSecret',false,'description','Include pending holds')),
    'HEALTHY', 1, 1, 200, 3000, 92, JSON_ARRAY('accounts','read-heavy','sla-gold'), '2026-12-24 04:41:00.000000', 1),

(3, 1, 1, 3, 'Verify Customer KYC Document',
    'Submits customer identity verification metadata for automated compliance checks.',
    'POST', 'https://stg-api.apiguardian-demo.internal/v2/accounts/verify-kyc',
    JSON_ARRAY(JSON_OBJECT('key','Content-Type','value','application/json','isSecret',false)),
    JSON_ARRAY(),
    'HEALTHY', 1, 1, 201, 8000, 214, JSON_ARRAY('kyc','compliance','onboarding'), '2026-12-24 04:39:00.000000', 6),

(4, 1, 2, 4, 'Issue OAuth2 Access Token',
    'Exchanges client assertions for scoped JWT session tokens.',
    'POST', 'https://auth.apiguardian-demo.internal/oauth2/token',
    JSON_ARRAY(JSON_OBJECT('key','Content-Type','value','application/x-www-form-urlencoded','isSecret',false)),
    JSON_ARRAY(),
    'HEALTHY', 1, 1, 200, 3000, 118, JSON_ARRAY('auth','oauth2','tier-0'), '2026-12-24 04:41:30.000000', 3),

(5, 1, 3, 4, 'Update Webhook Subscription',
    'Updates callback endpoint URLs and subscribed event types for partner webhooks.',
    'PUT', 'https://api.apiguardian-demo.internal/v1/webhooks/{webhookId}',
    JSON_ARRAY(JSON_OBJECT('key','Content-Type','value','application/json','isSecret',false)),
    JSON_ARRAY(),
    'DEGRADED', 1, 1, 200, 4000, 368, JSON_ARRAY('webhooks','partners'), '2026-12-24 04:38:00.000000', 6),

(6, 1, 2, 4, 'Delete Expired API Session',
    'Revokes and removes an inactive client session record from the active store.',
    'DELETE', 'https://auth.apiguardian-demo.internal/v1/sessions/{sessionId}',
    JSON_ARRAY(JSON_OBJECT('key','Accept','value','application/json','isSecret',false)),
    JSON_ARRAY(),
    'HEALTHY', 1, 1, 204, 2500, 74, JSON_ARRAY('sessions','cleanup','security'), '2026-12-24 04:40:20.000000', 3),

(7, 2, 5, 5, 'Process Order Refund',
    'Initiates a full or partial refund back to the original payment instrument.',
    'POST', 'https://stg-pay.apiguardian-demo.internal/v2/payments/refunds',
    JSON_ARRAY(JSON_OBJECT('key','Content-Type','value','application/json','isSecret',false)),
    JSON_ARRAY(),
    'FAILED', 1, 1, 200, 6000, 912, JSON_ARRAY('refunds','checkout'), '2026-12-24 04:36:00.000000', 5),

(8, 1, 1, 4, 'Get FX Reference Exchange Rates',
    'Returns latest spot FX rates for supported enterprise settlement currencies.',
    'GET', 'https://api.apiguardian-demo.internal/v1/fx/rates',
    JSON_ARRAY(JSON_OBJECT('key','Accept','value','application/json','isSecret',false)),
    JSON_ARRAY(JSON_OBJECT('key','base','value','USD','isSecret',false,'description','Base ISO currency')),
    'DEGRADED', 1, 1, 200, 3000, 412, JSON_ARRAY('fx','market-data'), '2026-12-24 04:39:15.000000', 1);

-- ----------------------------------------------------------------------------
-- 10. api_test_cases
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `api_test_cases` (
    `id`, `workspace_id`, `api_endpoint_id`, `name`, `description`, `test_type`,
    `priority`, `expected_status_code`, `expected_response_time_ms`, `request_body`,
    `is_enabled`, `last_result`, `last_executed_at`, `created_by`
) VALUES
(1, 1, 2, 'Verify Account Balance Returns 200 OK',
    'Confirms balance summary returns HTTP 200 with currency and availableBalance fields.',
    'STATUS_CODE_VALIDATION', 'CRITICAL', 200, 250, NULL, 1, 'PASSED', '2026-12-24 04:40:00.000000', 1),
(2, 2, 1, 'Capture Payment Latency Under SLA',
    'Ensures payment capture settles under the 400 ms SLA ceiling.',
    'RESPONSE_TIME_VALIDATION', 'CRITICAL', 200, 400, '{"authorizationId":"AUTH-99301","amount":245.5,"currency":"USD"}', 1, 'FAILED', '2026-12-24 04:36:00.000000', 2),
(3, 1, 4, 'OAuth2 Token Payload Contains Access Token',
    'Validates token response body includes access_token and token_type Bearer.',
    'JSON_FIELD_VALIDATION', 'CRITICAL', 200, 300, '{"grant_type":"client_credentials"}', 1, 'PASSED', '2026-12-24 04:32:00.000000', 3),
(4, 1, 3, 'KYC Document Verification Created Status',
    'Verifies onboarding document submission returns 201 Created.',
    'RESPONSE_BODY_VALIDATION', 'HIGH', 201, 600, '{"customerId":"CUS-88210","documentType":"PASSPORT"}', 1, 'PASSED', '2026-12-24 04:20:00.000000', 6),
(5, 1, 5, 'Webhook Update Returns JSON Content-Type',
    'Checks response headers include application/json content-type.',
    'HEADER_VALIDATION', 'MEDIUM', 200, 500, '{"active":true,"events":["payment.captured"]}', 1, 'PASSED', '2026-12-24 04:10:00.000000', 6),
(6, 2, 7, 'Refund Endpoint Handles Partial Amounts',
    'Verifies partial refund calculation returns COMPLETED status.',
    'JSON_FIELD_VALIDATION', 'HIGH', 200, 550, '{"paymentId":"PAY-4490","amount":45.0}', 1, 'FAILED', '2026-12-24 03:58:00.000000', 5);

-- ----------------------------------------------------------------------------
-- 11. test_assertions
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `test_assertions` (`id`, `test_case_id`, `field_path`, `operator`, `expected_value`, `sort_order`) VALUES
(1, 1, 'status_code',          'EQUALS',    '200',              1),
(2, 1, 'body.currency',        'EXISTS',    NULL,               2),
(3, 1, 'response_time_ms',     'LESS_THAN', '250',              3),
(4, 2, 'status_code',          'EQUALS',    '200',              1),
(5, 2, 'response_time_ms',     'LESS_THAN', '400',              2),
(6, 3, 'body.access_token',    'EXISTS',    NULL,               1),
(7, 3, 'body.token_type',      'EQUALS',    'Bearer',           2),
(8, 4, 'status_code',          'EQUALS',    '201',              1),
(9, 4, 'body.status',          'CONTAINS',  'ACCEPTED',         2),
(10,5, 'headers.content-type', 'CONTAINS',  'application/json', 1),
(11,6, 'status_code',          'EQUALS',    '200',              1),
(12,6, 'body.refundStatus',    'EQUALS',    'COMPLETED',        2);

-- ----------------------------------------------------------------------------
-- 12. test_suites
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `test_suites` (`id`, `workspace_id`, `project_id`, `environment_id`, `name`, `description`, `last_run_at`, `last_result`, `created_by`) VALUES
(1, 2, 5, 6, 'Payment Gateway Contract Suite', 'Critical regression checks covering payment capture, refunds, and SLA latency.', '2026-12-24 04:36:00.000000', 'FAILED', 2),
(2, 1, 1, 4, 'Core Banking Daily Health',      'Automated morning verification for account balance and KYC endpoints.',           '2026-12-24 04:40:00.000000', 'PASSED', 1),
(3, 1, 2, 4, 'Identity & Security Regression', 'Token issuance and webhook header contract checks.',                              '2026-12-24 04:32:00.000000', 'PASSED', 3);

-- ----------------------------------------------------------------------------
-- 13. test_suite_items
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `test_suite_items` (`id`, `test_suite_id`, `test_case_id`, `execution_order`) VALUES
(1, 1, 2, 1),
(2, 1, 6, 2),
(3, 2, 1, 1),
(4, 2, 4, 2),
(5, 3, 3, 1),
(6, 3, 5, 2);

-- ----------------------------------------------------------------------------
-- 14. test_executions
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `test_executions` (
    `id`, `workspace_id`, `test_case_id`, `test_suite_id`, `triggered_by`, `status`,
    `status_code`, `duration_ms`, `assertion_results_json`, `error_details`, `is_simulated`,
    `started_at`, `completed_at`
) VALUES
(1, 1, 1, 2, 1, 'PASSED', 200, 118,
    JSON_ARRAY(JSON_OBJECT('field','status_code','operator','EQUALS','expected','200','actual','200','passed',true)),
    NULL, 1, '2026-12-24 04:40:00.000000', '2026-12-24 04:40:00.118000'),
(2, 2, 2, 1, 2, 'FAILED', 200, 642,
    JSON_ARRAY(JSON_OBJECT('field','response_time_ms','operator','LESS_THAN','expected','400','actual','642','passed',false)),
    'Simulated assertion failure: response_time_ms (642 ms) exceeded threshold (400 ms).',
    1, '2026-12-24 04:36:00.000000', '2026-12-24 04:36:00.642000'),
(3, 2, 6, 1, 5, 'FAILED', 200, 785,
    JSON_ARRAY(JSON_OBJECT('field','body.refundStatus','operator','EQUALS','expected','COMPLETED','actual','PENDING_REVIEW','passed',false)),
    'Simulated assertion failure: expected body.refundStatus COMPLETED, received PENDING_REVIEW.',
    1, '2026-12-24 03:58:00.000000', '2026-12-24 03:58:00.785000');

-- ----------------------------------------------------------------------------
-- 15. monitoring_configs
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `monitoring_configs` (
    `id`, `workspace_id`, `api_endpoint_id`, `monitoring_name`, `check_interval`,
    `request_timeout_ms`, `expected_status_code`, `retry_count`, `alert_threshold_ms`,
    `health_status`, `is_enabled`, `uptime_percent`, `last_checked_at`, `last_success_at`,
    `last_failure_at`, `next_run_at`, `created_by`
) VALUES
(1, 2, 1, 'Capture Payment Authorization Monitor', '1m', 5000, 200, 3, 500, 'DOWN',     1, 97.40, '2026-12-24 04:40:00.000000', '2026-12-24 03:50:00.000000', '2026-12-24 04:36:00.000000', '2026-12-24 04:41:00.000000', 2),
(2, 1, 2, 'Get Account Balance Summary Monitor',   '5m', 3000, 200, 2, 400, 'HEALTHY',  1, 99.93, '2026-12-24 04:41:00.000000', '2026-12-24 04:41:00.000000', '2026-12-22 14:15:00.000000', '2026-12-24 04:46:00.000000', 1),
(3, 1, 4, 'Issue OAuth2 Access Token Monitor',     '1m', 3000, 200, 2, 400, 'HEALTHY',  1, 99.97, '2026-12-24 04:41:30.000000', '2026-12-24 04:41:30.000000', '2026-12-23 14:20:00.000000', '2026-12-24 04:42:30.000000', 3),
(4, 1, 5, 'Update Webhook Subscription Monitor',  '10m', 4000, 200, 3, 300, 'DEGRADED', 1, 99.25, '2026-12-24 04:38:00.000000', '2026-12-24 04:38:00.000000', '2026-12-24 04:36:00.000000', '2026-12-24 04:48:00.000000', 6),
(5, 2, 7, 'Process Order Refund Monitor',         '10m', 6000, 200, 3, 500, 'DOWN',     1, 97.80, '2026-12-24 04:36:00.000000', '2026-12-24 03:20:00.000000', '2026-12-24 04:36:00.000000', '2026-12-24 04:46:00.000000', 5);

-- ----------------------------------------------------------------------------
-- 16. monitoring_results
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `monitoring_results` (
    `id`, `monitoring_config_id`, `api_endpoint_id`, `status_code`, `response_time_ms`,
    `result_status`, `error_message`, `is_simulated`, `checked_at`
) VALUES
(1, 1, 1, 504, 684, 'DOWN',     'Simulated gateway timeout: exceeded 500 ms alert threshold.', 1, '2026-12-24 04:40:00.000000'),
(2, 2, 2, 200,  92, 'HEALTHY',  NULL,                                                          1, '2026-12-24 04:41:00.000000'),
(3, 3, 4, 200, 118, 'HEALTHY',  NULL,                                                          1, '2026-12-24 04:41:30.000000'),
(4, 4, 5, 200, 368, 'DEGRADED', 'Latency elevated above 300 ms warning target.',               1, '2026-12-24 04:38:00.000000'),
(5, 5, 7, 500, 912, 'DOWN',     'Simulated HTTP 500 Internal Server Error during check.',      1, '2026-12-24 04:36:00.000000');

-- ----------------------------------------------------------------------------
-- 17. incidents
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `incidents` (
    `id`, `incident_code`, `workspace_id`, `api_endpoint_id`, `monitoring_result_id`,
    `test_execution_id`, `title`, `description`, `severity`, `status`,
    `assignee_id`, `reported_by`, `error_status_code`, `error_message`,
    `acknowledged_at`, `resolved_at`, `resolution_minutes`, `resolution_summary`,
    `created_at`, `updated_at`
) VALUES
(1, 'INC-2044', 2, 1, 1, 2,
    'Elevated P95 latency on POST /v3/payments/capture',
    'Three consecutive simulated probe checks exceeded the 500 ms latency threshold in Production.',
    'CRITICAL', 'INVESTIGATING', 2, 2, 504,
    'Simulated Gateway Timeout: actual 684 ms vs 500 ms threshold.',
    '2026-12-24 04:18:00.000000', NULL, NULL, NULL,
    '2026-12-24 04:15:00.000000', '2026-12-24 04:40:00.000000'),

(2, 'INC-2043', 2, 7, 5, 3,
    'Intermittent 500 responses on Order Refund endpoint',
    'Staging synthetic tests reported assertion mismatches and HTTP 500 responses on partial refunds.',
    'HIGH', 'OPEN', 5, 4, 500,
    'Simulated HTTP 500 during partial refund validation.',
    NULL, NULL, NULL, NULL,
    '2026-12-24 03:45:00.000000', '2026-12-24 03:58:00.000000'),

(3, 'INC-2040', 1, 4, 3, NULL,
    'Auth token refresh endpoint timeout spike',
    'Temporary token refresh slowdowns occurred during signing key rotation window.',
    'HIGH', 'RESOLVED', 3, 3, 504,
    'Resolved: transient timeout during simulated signing key rotation.',
    '2026-12-23 14:25:00.000000', '2026-12-23 15:08:00.000000', 48,
    'Restored connection pool size and buffered rotation window. Latency returned to 118 ms.',
    '2026-12-23 14:20:00.000000', '2026-12-23 15:08:00.000000');

-- ----------------------------------------------------------------------------
-- 18. incident_updates (notes & chronological timeline history)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `incident_updates` (
    `id`, `workspace_id`, `incident_id`, `author_user_id`, `update_type`,
    `previous_status`, `new_status`, `note_text`, `is_internal`, `created_at`
) VALUES
(1, 2, 1, NULL, 'CREATED',        NULL,            'OPEN',          'Incident created after 3 consecutive simulated threshold violations.', 1, '2026-12-24 04:15:00.000000'),
(2, 2, 1, 2,    'ASSIGNED',       'OPEN',          'OPEN',          'Assigned to Dinithi Jayawardena for triage.',                            1, '2026-12-24 04:18:00.000000'),
(3, 2, 1, 2,    'STATUS_CHANGED', 'OPEN',          'INVESTIGATING', 'Status changed from Open to Investigating.',                             1, '2026-12-24 04:22:00.000000'),
(4, 2, 1, 2,    'COMMENT',        NULL,            NULL,            'Reviewing simulated pool metrics; capture retries spiked during batch settlement.', 1, '2026-12-24 04:40:00.000000'),
(5, 2, 2, NULL, 'CREATED',        NULL,            'OPEN',          'Incident opened following test execution failure on refund endpoint.',   1, '2026-12-24 03:45:00.000000'),
(6, 1, 3, 3,    'RESOLVED',       'INVESTIGATING', 'RESOLVED',      'Resolved after restoring pool size. Latency stabilized at 118 ms.',      1, '2026-12-23 15:08:00.000000');

-- ----------------------------------------------------------------------------
-- 19. notifications
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `notifications` (`id`, `workspace_id`, `user_id`, `incident_id`, `title`, `message`, `severity`, `is_read`, `read_at`, `created_at`) VALUES
(1, 2, 2, 1,    'Latency spike detected on Payment Gateway v3', 'P95 response time crossed 500 ms threshold in us-east-1.',    'CRITICAL', 0, NULL,                         '2026-12-24 04:40:00.000000'),
(2, 2, 5, 2,    'Regression suite completed with 2 failures',   'Payment Gateway Contract Suite finished with 2 failed checks.','WARNING',  0, NULL,                         '2026-12-24 03:58:00.000000'),
(3, 1, 1, NULL, 'New API registered in Core Banking',           'POST /v2/accounts/verify-kyc added by Nimal Silva.',          'INFO',     0, NULL,                         '2026-12-24 03:15:00.000000'),
(4, 1, 3, 3,    'Incident INC-2040 resolved',                   'Issue OAuth2 Access Token restored to 99.97% uptime.',        'SUCCESS',  1, '2026-12-23 15:15:00.000000', '2026-12-23 15:08:00.000000');

-- ----------------------------------------------------------------------------
-- 20. audit_logs (never contains secrets, raw tokens, or Authorization headers)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `audit_logs` (`id`, `workspace_id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `summary`, `details_json`, `ip_address`, `created_at`) VALUES
(1, 1, 1, 'WORKSPACE_CREATED',     'workspaces',       '1', 'Initialized Core Banking APIs workspace.',                JSON_OBJECT('code','ws-prod-core'),                        '192.0.2.10', '2026-01-12 09:00:00.000000'),
(2, 1, 6, 'API_ENDPOINT_CREATED',  'api_endpoints',    '3', 'Registered POST /v2/accounts/verify-kyc in Staging.',     JSON_OBJECT('method','POST','environment','Staging'),      '192.0.2.14', '2026-11-12 08:00:00.000000'),
(3, 1, 3, 'ENV_VAR_UPDATED',       'environment_variables','3','Updated vault reference metadata for SERVICE_AUTH_REF.', JSON_OBJECT('varKey','SERVICE_AUTH_REF','isSecret',true),    '192.0.2.18', '2026-12-19 12:30:00.000000'),
(4, 2, 2, 'INCIDENT_STATUS_CHANGE','incidents',        '1', 'Moved INC-2044 from OPEN to INVESTIGATING.',              JSON_OBJECT('from','OPEN','to','INVESTIGATING'),           '192.0.2.21', '2026-12-24 04:22:00.000000');
