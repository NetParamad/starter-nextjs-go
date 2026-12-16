# Enterprise Starter Spec

## Problem Statement

The repository is a minimal Next.js and experimental Go starter. Teams need an internal, reusable baseline that proves authentication, organization membership, RBAC, auditability, observability, quality gates, and self-hosted deployment before project work begins.

## Solution

Provide an invite-only, multi-organization enterprise starter with a polished shadcn Base Nova shell, Better Auth authentication, Drizzle/PostgreSQL persistence, audit logging, Go edge/health/metrics endpoints, automated tests, CI, Docker Compose, and raw Kubernetes manifests.

## User Stories

1. As a new user, I want to sign in with email and password so I can access my workspace.
2. As an invited user, I want to create my account from an invitation link so I can join an organization.
3. As a user with password trouble, I want a reset link by email so I can regain access.
4. As an enterprise user, I want optional single sign-on via OIDC so I can use my identity provider.
5. As a multi-organization user, I want to switch active organizations so I can work in separate workspaces.
6. As an owner, I want to create an organization so my team has a workspace.
7. As an owner or admin, I want to invite people with a role so access is granted intentionally.
8. As an owner, I want to change member roles and remove members so access stays current.
9. As a viewer, I want read-only access so I can review information without changing it.
10. As a member, I want to review the audit log with filters and pagination so I can trace administrative activity.
11. As an owner/admin, I want to update organization settings and delete an organization safely so lifecycle changes are controlled.
12. As a user, I want light and dark themes so the interface fits my preference.
13. As an operator, I want liveness, readiness, metrics, structured logs, request IDs, and optional OTLP export so I can operate the service.
14. As a platform engineer, I want a standalone container image, Compose setup, and Kubernetes manifests so I can self-host.
15. As an engineer, I want unit, Go, and Playwright tests plus CI so changes stay safe.

## Implementation Decisions

- Next.js App Router with React 19, TypeScript, Turbopack, Cache Components, and standalone output.
- shadcn Base Nova preset with zinc theme, Noto Sans body, JetBrains Mono headings, lucide icons.
- Better Auth with organization plugin, custom access control roles, email/password, closed signup, SMTP invitation/reset delivery, optional generic OIDC, and cookie-backed sessions.
- PostgreSQL with Drizzle ORM and generated SQL migrations. Custom append-only audit log table.
- Active organization stored in the Better Auth session; users can belong to many organizations.
- Roles: owner (full), admin (members/settings, no deletion), member (normal use), viewer (read-only).
- Audit events store actor, organization, action, target, IP, user agent, metadata, timestamp. Organization and invitation mutations are logged from Better Auth organization hooks; auth events from server actions/session hooks.
- Validation with zod; server actions handle auth, organization, membership, invitation, settings, and password flows.
- Go proxy runs on all requests for request ID and security headers; Go routes provide health and metrics; Node route provides DB readiness and Node process metrics.
- Structured JSON logging and `@vercel/otel` registration.
- pnpm only; committed lockfile.
- Docker multi-stage build, Compose with Postgres + Mailpit + optional app profile, raw K8s Deployment/Service/Ingress/ConfigMap/Secret example.
- GitHub Actions CI runs migrations, seed, lint, typecheck, unit tests, Go checks, build, and Playwright.

## Testing Decisions

- Unit tests target pure behavior: RBAC permission matrix, slug normalization, time helpers.
- Go tests target HTTP handlers.
- Playwright tests exercise real browser flows through the Go proxy: owner sign-in, onboarding, invite viewer, invite signup, RBAC read-only, audit events, password reset, organization creation, and protected redirects.
- Prefer external behavior over implementation details.

## Out of Scope

- Billing, subscriptions, and usage metering
- SAML, SCIM, teams, and fine-grained per-resource permissions
- Background queues, email templates beyond invitation/reset, and multi-language i18n
- Helm chart and cloud provider IaC
- Production OIDC provider integration tests

## Further Notes

- Go route support is experimental in Next.js 16.5. The compiled Go runtime targets the build host OS/architecture with CGO disabled.
- Invited users must accept invitations by email; public signup is disabled.
