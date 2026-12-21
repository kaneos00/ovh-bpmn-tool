-- Function/responsibility <-> BPMN lane mappings (V0.9).
-- The scope is explicit per BPMN resource. A function without a lane is
-- represented by a function-only row; a lane without a function is detected
-- from the latest published BPMN content unless explicitly qualified.

CREATE TABLE IF NOT EXISTS organization_function_lane_mappings (
  id uuid DEFAULT uuid_generate_v4() NOT NULL PRIMARY KEY,
  "createdBy" varchar(64) NOT NULL DEFAULT 'system',
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "resourceId" uuid NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  "functionId" uuid REFERENCES job_functions(id) ON DELETE RESTRICT,
  "laneId" varchar(255),
  status varchar(32) NOT NULL DEFAULT 'mapped',
  note text,
  CONSTRAINT organization_function_lane_mappings_status_check
    CHECK (status IN ('mapped', 'to_map', 'not_applicable')),
  CONSTRAINT organization_function_lane_mappings_shape_check CHECK (
    (status = 'mapped' AND "functionId" IS NOT NULL AND "laneId" IS NOT NULL)
    OR
    (status IN ('to_map', 'not_applicable')
      AND (("functionId" IS NOT NULL)::integer + ("laneId" IS NOT NULL)::integer = 1))
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS organization_function_lane_mappings_resource_function_unique
  ON organization_function_lane_mappings ("resourceId", "functionId")
  WHERE "functionId" IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS organization_function_lane_mappings_resource_lane_unique
  ON organization_function_lane_mappings ("resourceId", "laneId")
  WHERE "laneId" IS NOT NULL;
CREATE INDEX IF NOT EXISTS organization_function_lane_mappings_resource_status_idx
  ON organization_function_lane_mappings ("resourceId", status);
