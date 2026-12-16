# ADR 0001: Enterprise starter foundation

## Status

Accepted

## Context

The repository began as a small Next.js App Router project with experimental Go route and proxy support. The goal is to evolve it into an internal, reusable enterprise starter without introducing a second deployment topology or external SaaS dependencies.

## Decisions

- Use Better Auth with the organization plugin, custom organization roles, email/password authentication, invite-only onboarding, password reset email, and optional generic OIDC.
- Store application and auth data in PostgreSQL with Drizzle ORM and SQL migrations.
- Keep the starter self-hosted first: Docker Compose for local dependencies and an image, raw Kubernetes manifests for deployment. `next start` and `output: "standalone"` are the supported runtime modes.
- Keep the Go proxy as the request edge for request IDs and security headers. Go routes provide health and Prometheus metrics endpoints, isolated behind `experimental.goRoutes` because the feature is experimental.
- Use pnpm as the single package manager and commit the lockfile.
- Enforce lint, typecheck, unit tests, Go checks, production build, and Playwright end-to-end tests in CI.

## Consequences

- Operators must run migrations and seed an initial owner before inviting users.
- Generic OIDC is optional and only appears in the sign-in UI when configured.
- Go routes remain experimental; authentication, organization management, and React rendering stay in the Node.js runtime.
- Local and production deployments need a PostgreSQL-compatible database and SMTP delivery for invitations and password resets.
