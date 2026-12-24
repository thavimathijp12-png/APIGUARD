# Security Policy

## Current Scope
This repository currently contains the **APIGUARD frontend** powered by isolated mock data. Authentication, role-based access control (RBAC), and outbound request execution will be enforced server-side by the Java Spring Boot backend once integrated.

## Frontend Security Practices
- **No direct arbitrary outbound requests:** API Explorer, Test Management, and Monitoring do **not** send user-supplied URLs directly from the browser.
- **No credential persistence:** Authorization inputs in API Explorer remain in React memory only and are stripped before saving requests or history entries.
- **No sensitive `localStorage` data:** Only harmless UI preferences (`apiguardian_workspace_id` and `apiguardian_appearance_prefs`) are stored locally.
- **CSV formula safety:** Shared export utilities neutralize formula-leading characters (`=`, `+`, `-`, `@`).

## Required Backend Controls (Before Production)
- Enforce **SSRF protection** (block loopback, link-local, RFC-1918 private IPs, and unsafe redirects) on any server-side request proxy or monitor.
- Enforce **authentication and RBAC** on every Spring Boot controller endpoint.
- Store refresh/session tokens securely (prefer HttpOnly, Secure, SameSite cookies).
- Never log `Authorization`, `Cookie`, or API key headers.

## Reporting a Vulnerability
Do **not** open a public issue containing credentials, tokens, or exploit details. Report suspected vulnerabilities privately to the repository maintainers.
