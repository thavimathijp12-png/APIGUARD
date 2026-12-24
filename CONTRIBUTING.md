# Contributing to APIGUARD (Frontend)

Thank you for contributing to the **APIGUARD** frontend! Follow these guidelines to keep code quality consistent and reviews smooth.

## Scope
- This repository currently hosts the **React + Vite + Tailwind CSS frontend**.
- Do **not** modify backend (Java Spring Boot) or database (MySQL) files from frontend PRs.
- Keep mock datasets under `src/data/` and service adapters under `src/services/`.

## Branching & Commit Conventions
1. Always branch from the latest `origin/main` — never commit directly to `main`.
2. Use descriptive branch names:
   - `feat/<short-name>` — new frontend feature
   - `fix/<short-name>` — bug fix
   - `refactor/<short-name>` — structural improvement without behavior change
   - `test/<short-name>` — unit or component tests
   - `docs/<short-name>` — documentation updates
   - `chore/<short-name>` — tooling, linting, formatting, CI
3. Write concise Conventional Commit messages (e.g., `feat: add shared pagination component`).

## Quality Checks Before Opening a PR
Run the following commands locally:

```powershell
npm run format:check
npm run lint
npm run build
```

When the Vitest PR is merged, also run `npm test`.

## Security Rules
- Never commit `.env` files, real tokens, passwords, or secrets.
- Never make direct browser requests to arbitrary user-configured URLs.
- Keep simulated/mock data clearly labeled in the UI.
