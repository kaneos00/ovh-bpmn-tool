# Organization module (V0.9)

The module implements the V0.9 organization model on top of the stable V0.8
application base. The business model distinguishes theoretical job profiles,
functions/responsibilities, dated assignments and BPMN lane mappings.

## Business model

- A job profile groups theoretical functions/responsibilities.
- Each function belongs to one job profile only.
- There is no independent permanent-position holder record: actual organization
  is represented by dated assignments.
- An assignment belongs to one person and a context (global organization or
  project), and can select a subset of functions from one or several profiles.
- The normal workflow uses common assignment dates. The assignment/function
  link also supports optional function-specific dates for the future.
- Assignment history is retained; later profile changes must not rewrite the
  functions recorded on past assignments.

## BPMN lane mappings

- A function can map to at most one lane in a given BPMN resource/process.
- A lane can map to at most one function.
- A function can be mapped to lanes in several different processes.
- Mappings are independent of the person currently assigned to the function.
- The process scope is explicit: function-only rows identify functions expected
  in a process but not yet mapped; lane-only diagnostics identify BPMN lanes
  without an associated function.
- A missing link can be explicitly qualified as not applicable. No mapping is
  generated automatically.
- Lane IDs are validated against the latest published BPMN content. Existing
  mappings are reported as stale if a later published version no longer
  contains the lane.

## Identity and access

Organization assignments reference `app_users.id` (UUID), not the mutable
username. The existing project membership lookup remains username-based where
required by V0.8 compatibility.

Project-scoped BPMN mapping operations verify that the process is linked to the
project and enforce the project's viewer/modeler role, with the existing
organization-admin exception.

## Compatibility

Legacy `organization_positions`, `organization_assignments` and hierarchy
entities are retained during the compatibility period. The V0.9 profile
screens use `organization_positions` as the storage table for job profiles;
it is not treated as an independently staffed permanent position. The legacy
hierarchy table is not the source of truth for V0.9 assignments.

## Follow-up

- Complete the frontend for function-to-lane mapping and the two-way diagnostics.
- Review historical data migration against representative databases before
  applying the migration outside CI.
- Indicators for project function coverage and organization/profile alignment
  are tracked separately in issue #208 and are not a V0.9 delivery blocker.
