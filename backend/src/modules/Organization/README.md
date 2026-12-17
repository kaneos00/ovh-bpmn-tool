# Organization module (V0.8 port)

This module introduces the permanent organization directory as an additive feature on top of V0.8.

## Initial scope
- Permanent positions, independent from their holders.
- Dated holder assignments with history retained.
- A hierarchy between permanent positions, with one parent at most and cycle prevention.
- Administrative organization endpoints and a personal workspace endpoint.

## Identity
Organization assignments reference `app_users.id` (UUID), not the mutable username.
The authenticated header and existing `project_members.userId` remain username-based in V0.8; the service resolves the username to the stable app_users UUID for organization records and uses the username only for the existing project-membership lookup.

## Deliberately deferred
- The nullable bridge from project roles to permanent positions. This requires an additive change to the V0.8 JobArchitecture service and UI; the older divergent JobArchitecture implementation is not copied.
- Frontend screens and navigation integration.
- Responsibility/function ownership and lane-to-responsibility completeness controls, which remain governed by issues #205 and #207.
- The generic job-function link is retained as an optional descriptive reference pending final clarification of the distinction between a generic function sheet and a responsibility owned by one position.

## Integrity
- A permanent position may be vacant.
- Assignment periods for the same position cannot overlap, including concurrent writes.
- A position may have at most one hierarchical parent; cycles are rejected.
- Deactivation is preferred over physical deletion.
