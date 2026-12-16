# Glossary

## Organization

A workspace that owns members, invitations, and audit events. A user can belong to multiple organizations and has one active organization per session.

## Active organization

The organization currently selected in the user's session. Permission checks and data queries for a workspace use the active organization.

## Member

A user's membership in one organization. A member has exactly one role in that organization.

## Role

The permission level of a member within an organization: `owner`, `admin`, `member`, or `viewer`.

## Invitation

A pending request for an email address to join an organization with a specific role. An invitation is single-use and expires after seven days.

## Audit event

An append-only record of a security or administrative action in an organization or authentication flow. Audit events are visible to organization members with audit read access.

## Enterprise starter

An internal, reusable application baseline that includes authentication, organizations, RBAC, audit logging, observability, tests, CI, and self-hosted deployment artifacts.
