-- V0.9 organization model:
-- job profiles group functions; dated assignments select one or more functions.
-- Legacy permanent-position tables remain in place for compatibility during migration.

-- Refuse an ambiguous legacy mapping rather than arbitrarily assigning one
-- shared reference function to a single job profile.
DO $
BEGIN
  IF EXISTS (
    SELECT 1
    FROM organization_positions
    WHERE "functionId" IS NOT NULL
    GROUP BY "functionId"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'V0.9 migration blocked: a legacy job function is linked to multiple organization positions; resolve the profile mapping before retrying';
  END IF;
END $;


CREATE TABLE IF NOT EXISTS organization_position_functions (
  id uuid DEFAULT uuid_generate_v4() NOT NULL PRIMARY KEY,
  "createdBy" varchar(64) NOT NULL DEFAULT 'system',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "positionId" uuid NOT NULL REFERENCES organization_positions(id) ON DELETE RESTRICT,
  "functionId" uuid NOT NULL REFERENCES job_functions(id) ON DELETE RESTRICT,
  "sortOrder" integer NOT NULL DEFAULT 0,
  CONSTRAINT organization_position_functions_sort_check CHECK ("sortOrder" >= 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS organization_position_functions_function_unique
  ON organization_position_functions ("functionId");
CREATE UNIQUE INDEX IF NOT EXISTS organization_position_functions_position_function_unique
  ON organization_position_functions ("positionId", "functionId");
CREATE INDEX IF NOT EXISTS organization_position_functions_position_order_idx
  ON organization_position_functions ("positionId", "sortOrder");

-- Preserve the former one-function profile link as the first member of the
-- new one-profile-per-function collection.
INSERT INTO organization_position_functions (
  "createdBy", "positionId", "functionId", "sortOrder"
)
SELECT position."createdBy", position.id, position."functionId", 0
FROM organization_positions position
WHERE position."functionId" IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS organization_function_assignments (
  id uuid DEFAULT uuid_generate_v4() NOT NULL PRIMARY KEY,
  "createdBy" varchar(64) NOT NULL DEFAULT 'system',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "userId" uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  "projectId" uuid REFERENCES projects(id) ON DELETE RESTRICT,
  "startDate" date NOT NULL,
  "endDate" date,
  "isActing" boolean NOT NULL DEFAULT false,
  note text,
  CONSTRAINT organization_function_assignments_dates_check
    CHECK ("endDate" IS NULL OR "endDate" >= "startDate")
);
CREATE INDEX IF NOT EXISTS organization_function_assignments_user_dates_idx
  ON organization_function_assignments ("userId", "startDate", "endDate");
CREATE INDEX IF NOT EXISTS organization_function_assignments_project_dates_idx
  ON organization_function_assignments ("projectId", "startDate", "endDate")
  WHERE "projectId" IS NOT NULL;

CREATE TABLE IF NOT EXISTS organization_function_assignment_functions (
  id uuid DEFAULT uuid_generate_v4() NOT NULL PRIMARY KEY,
  "createdBy" varchar(64) NOT NULL DEFAULT 'system',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "assignmentId" uuid NOT NULL REFERENCES organization_function_assignments(id) ON DELETE CASCADE,
  "functionId" uuid NOT NULL REFERENCES job_functions(id) ON DELETE RESTRICT,
  "startDate" date,
  "endDate" date,
  CONSTRAINT organization_function_assignment_functions_dates_check
    CHECK ("startDate" IS NULL OR "endDate" IS NULL OR "endDate" >= "startDate")
);
CREATE UNIQUE INDEX IF NOT EXISTS organization_function_assignment_functions_unique
  ON organization_function_assignment_functions ("assignmentId", "functionId");
CREATE INDEX IF NOT EXISTS organization_function_assignment_functions_function_idx
  ON organization_function_assignment_functions ("functionId");

-- Backfill the legacy dated assignments. They remain in their original table
-- until the compatibility period is complete; the new table becomes the V0.9
-- source for function-based assignment workflows.
INSERT INTO organization_function_assignments (
  id, "createdBy", "createdAt", "updatedAt", "userId",
  "startDate", "endDate", note
)
SELECT assignment.id, assignment."createdBy", assignment."createdAt",
       assignment."updatedAt", assignment."userId",
       assignment."startDate", assignment."endDate", assignment.note
FROM organization_assignments assignment
ON CONFLICT (id) DO NOTHING;

INSERT INTO organization_function_assignment_functions (
  "createdBy", "assignmentId", "functionId"
)
SELECT assignment."createdBy", assignment.id, position."functionId"
FROM organization_assignments assignment
JOIN organization_positions position ON position.id = assignment."positionId"
WHERE position."functionId" IS NOT NULL
ON CONFLICT DO NOTHING;

-- Existing project-member job-position links have no effective dates and are
-- deliberately not guessed into dated assignments. They remain available
-- through the existing JobArchitecture API until explicitly migrated.
