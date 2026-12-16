# Enterprise Starter

Internal, reusable Next.js App Router starter with Better Auth organizations, role-based access control, audit logging, Drizzle/PostgreSQL, a Go edge proxy and Go health/metrics routes, observability hooks, automated tests, CI, and self-hosted Docker/Kubernetes artifacts.

## Stack

- Next.js 16.5 (App Router, Turbopack, standalone output)
- React 19 and TypeScript
- shadcn/ui Base Nova preset (`b3ERXGwGGG`), zinc theme, Noto Sans + JetBrains Mono, lucide icons
- Better Auth 1.7 with organization, custom RBAC roles, invite-only signup, password reset, optional generic OIDC
- Drizzle ORM + PostgreSQL 17
- Nodemailer + SMTP (Mailpit for local development)
- Go 1.24+ experimental `route.go` / `proxy.go` support
- Structured JSON logs, request IDs, OpenTelemetry via `@vercel/otel`, Prometheus-style metrics
- Vitest, Playwright, Go tests, GitHub Actions
- Dockerfile, Docker Compose, raw Kubernetes manifests

## Quick start

```bash
pnpm install
cp .env.example .env.local
docker compose up -d postgres mailpit
pnpm db:migrate
pnpm seed
pnpm dev
```

Open `http://localhost:3000`. Sign in with any seeded demo account from `.env.local` (all use `ChangeMe123!` by default). Select the seeded organization, then review Members, Audit, and Settings.

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@example.com` | `ChangeMe123!` |
| Admin | `admin@example.com` | `ChangeMe123!` |
| Member | `member@example.com` | `ChangeMe123!` |
| Viewer | `viewer@example.com` | `ChangeMe123!` |

In development (or when `SHOW_DEMO_ACCOUNTS=true`), the sign-in page lists these accounts and clicking one fills the form. Set `SHOW_DEMO_ACCOUNTS=false` in production.

Mailpit captures outgoing invitation and password-reset emails at `http://localhost:8025`.

> For this workspace's local environment, Postgres is already available on port 5432; `.env.local` is configured to use it. On a fresh machine use the Compose defaults from `.env.example`.

## Environment

See `.env.example` for all variables. Key variables:

- `DATABASE_URL` — PostgreSQL connection string
- `BETTER_AUTH_SECRET` — at least 32 random characters in production
- `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` — public application URL
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — email delivery
- `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_PROVIDER_NAME` — optional generic OIDC SSO
- `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SERVICE_NAME` — optional OTLP export
- `SEED_OWNER_*`, `SEED_DEMO_PASSWORD`, `SEED_ORGANIZATION_*` — demo account seed command
- `SHOW_DEMO_ACCOUNTS` — show click-to-fill demo accounts on the sign-in page

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start development server |
| `pnpm build` / `pnpm start` | Production build and standalone server (`postbuild` copies static assets) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm db:generate` | Generate Drizzle migration |
| `pnpm db:migrate` | Apply Drizzle migrations |
| `pnpm seed` | Create seeded owner and organization |
| `pnpm go:test` | Run Go unit tests |

## Authentication and RBAC

Signup is closed. The owner is created by `pnpm seed`, and owner/admin users invite members by email. Invited users create an account from the invitation link. Password reset uses SMTP links. If OIDC is configured, a SSO button appears on the sign-in page.

Default roles:

| Role | Capabilities |
| --- | --- |
| `owner` | All organization actions including settings and organization deletion |
| `admin` | Manage members/invitations and organization settings; cannot delete the organization |
| `member` | Normal workspace use and read audit logs |
| `viewer` | Read-only workspace access including audit logs |

A user can belong to multiple organizations and switch the active organization from the sidebar.

## Go routes and proxy

`experimental.goRoutes` is enabled in `next.config.ts`.

- `proxy.go` runs at the edge for every request: assigns `x-request-id` and adds security headers.
- `/api/health` (Go) — liveness endpoint
- `/api/metrics` (Go) — Go proxy request counter in Prometheus text format
- `/api/ready` (Node) — database readiness check
- `/api/metrics/node` (Node) — Node process metrics
- `/api/hello`, `/api/items/[id]` (Go) — example route handlers

Go routes are experimental and always dynamic. Go is required for `next dev` and `next build`, and is not required in production when running `next start` or standalone output.

## Deployment

### Docker Compose

```bash
docker compose --profile full up --build -d
```

The `full` profile runs Postgres and Mailpit, a one-shot migrate/seed service built from the builder stage, then the standalone app container. The app waits for migration/seed success before starting.

### Kubernetes

Apply `k8s/configmap.yaml`, create `k8s/secret.example.yaml` with real values, run database migrations (`pnpm db:migrate`) against the production database, then apply `k8s/deployment.yaml`. The Deployment exposes `/api/ready` and `/api/health` probes and runs the non-root standalone image.

### Standalone Node

```bash
pnpm build
pnpm start
```

`postbuild` copies `.next/static` and `public` into `.next/standalone`. Ensure environment variables and the compiled Go executable are present in `.next/standalone` as produced by the build. Do not use `next start` with `output: "standalone"`.

## Testing

- Unit tests cover RBAC permissions, slug normalization, and time helpers.
- Go tests cover health and metrics handlers.
- Playwright covers sign-in, organization selection/creation, inviting and onboarding a viewer, read-only RBAC, audit events, forgot/reset password, and protected-route redirects.
- CI runs PostgreSQL, migrations, seed, Mailpit, lint, typecheck, unit tests, Go checks, production build, and Playwright.
