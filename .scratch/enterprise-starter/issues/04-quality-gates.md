# 04: Quality gates and tests

**What to build:** Unit tests, Go tests, Playwright end-to-end flow, and GitHub Actions CI.

**Blocked by:** 01, 02, 03

**Status:** done

- [x] Vitest covers permissions, slugs, and time helpers
- [x] Go tests cover health and metrics handlers
- [x] Playwright covers owner onboarding, invite/signup viewer, RBAC, audit, reset password, create org, protected redirect
- [x] CI runs lint, typecheck, unit/go checks, build, and Playwright with Postgres + Mailpit
