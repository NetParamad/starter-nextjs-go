# 03: Go edge, observability, deployment artifacts

**What to build:** Go proxy request IDs/security headers, Go health and metrics routes, Node readiness/process metrics, OTLP registration, Dockerfile, Compose, and Kubernetes manifests.

**Blocked by:** 01

**Status:** done

- [x] Every response carries request ID and security headers
- [x] `/api/health`, `/api/metrics`, `/api/ready`, `/api/metrics/node` respond
- [x] Standalone Docker image builds the Go executable and Next.js output
- [x] Compose defines Postgres, Mailpit, and optional app
- [x] Raw Kubernetes manifests include probes and config/secret examples
