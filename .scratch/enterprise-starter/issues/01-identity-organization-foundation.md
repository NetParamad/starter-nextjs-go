# 01: Identity and organization foundation

**What to build:** Sign-in, invite-only account onboarding, password reset, organizations, active organization selection, custom RBAC roles, and audit logging backed by PostgreSQL.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Seeded owner can sign in and select an organization
- [x] Owner can invite a member; invited user can create an account and join
- [x] Password reset works through SMTP
- [x] Custom owner/admin/member/viewer permissions are enforced
- [x] Organization/invitation/member mutations produce audit events
