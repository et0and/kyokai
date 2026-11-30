CREATE TABLE IF NOT EXISTS user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS session (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  userId TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  ipAddress TEXT,
  userAgent TEXT
);

CREATE TABLE IF NOT EXISTS account (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt TEXT,
  refreshTokenExpiresAt TEXT,
  scope TEXT,
  password TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_domains (
  host TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_member (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  userId TEXT NOT NULL,
  role TEXT NOT NULL,
  joinedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS branding (
  workspaceId TEXT PRIMARY KEY,
  productName TEXT NOT NULL,
  logoAssetId TEXT,
  primaryColor TEXT NOT NULL,
  accentColor TEXT NOT NULL,
  fontFamily TEXT NOT NULL,
  customDomain TEXT
);

CREATE TABLE IF NOT EXISTS feature_flag (
  workspaceId TEXT NOT NULL,
  key TEXT NOT NULL,
  enabled INTEGER NOT NULL,
  PRIMARY KEY (workspaceId, key)
);

CREATE TABLE IF NOT EXISTS issue_state (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  groupName TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS field_definition (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  options TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS project (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  key TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  state TEXT NOT NULL,
  priority TEXT NOT NULL,
  leadId TEXT,
  startAt TEXT,
  targetAt TEXT,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS issue (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  projectId TEXT,
  number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  stateId TEXT NOT NULL,
  priority TEXT NOT NULL,
  assigneeId TEXT,
  labelIds TEXT NOT NULL,
  estimate REAL,
  dueAt TEXT,
  parentId TEXT,
  createdBy TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS media_asset (
  id TEXT PRIMARY KEY,
  workspaceId TEXT NOT NULL,
  r2Key TEXT NOT NULL,
  contentType TEXT NOT NULL,
  byteSize INTEGER NOT NULL,
  filename TEXT NOT NULL,
  uploadedBy TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
