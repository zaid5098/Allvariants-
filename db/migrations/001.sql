-- Immutable synthetic records only.
CREATE TABLE tenants (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('internal','client','agency')),
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL CHECK(created_at >= 0)
) STRICT;
CREATE UNIQUE INDEX one_internal ON tenants(kind) WHERE kind = 'internal';

CREATE TABLE projects (
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL CHECK(created_at >= 0),
  PRIMARY KEY (tenant_id,id)
) STRICT;

CREATE TABLE properties (
  tenant_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  id TEXT NOT NULL,
  origin_normalized TEXT NOT NULL CHECK(origin_normalized = 'https://fixture.invalid'),
  created_at INTEGER NOT NULL CHECK(created_at >= 0),
  PRIMARY KEY (tenant_id,id),
  UNIQUE (tenant_id,project_id,origin_normalized),
  FOREIGN KEY (tenant_id,project_id) REFERENCES projects(tenant_id,id)
) STRICT;
