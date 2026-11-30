import { integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified").notNull().default(0),
  image: text("image"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
});

export const sessions = sqliteTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: text("userId").notNull(),
  expiresAt: text("expiresAt").notNull(),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
});

export const accounts = sqliteTable("account", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: text("accessTokenExpiresAt"),
  refreshTokenExpiresAt: text("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
});

export const verifications = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: text("expiresAt").notNull(),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
});

export const workspaceDomains = sqliteTable("workspace_domains", {
  host: text("host").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
});

export const workspaceMembers = sqliteTable("workspace_member", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  userId: text("userId").notNull(),
  role: text("role").notNull(),
  joinedAt: text("joinedAt").notNull(),
});

export const branding = sqliteTable("branding", {
  workspaceId: text("workspaceId").primaryKey(),
  productName: text("productName").notNull(),
  logoAssetId: text("logoAssetId"),
  primaryColor: text("primaryColor").notNull(),
  accentColor: text("accentColor").notNull(),
  fontFamily: text("fontFamily").notNull(),
  customDomain: text("customDomain"),
});

export const featureFlags = sqliteTable(
  "feature_flag",
  {
    workspaceId: text("workspaceId").notNull(),
    key: text("key").notNull(),
    enabled: integer("enabled").notNull(),
  },
  (table) => [primaryKey({ columns: [table.workspaceId, table.key] })],
);

export const issueStates = sqliteTable("issue_state", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  name: text("name").notNull(),
  color: text("color").notNull(),
  group: text("groupName").notNull(),
  position: integer("position").notNull(),
});

export const fieldDefinitions = sqliteTable("field_definition", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  options: text("options").notNull(),
  position: integer("position").notNull(),
});

export const projects = sqliteTable("project", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  key: text("key").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  state: text("state").notNull(),
  priority: text("priority").notNull(),
  leadId: text("leadId"),
  startAt: text("startAt"),
  targetAt: text("targetAt"),
  createdAt: text("createdAt").notNull(),
});

export const issues = sqliteTable("issue", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  projectId: text("projectId"),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  stateId: text("stateId").notNull(),
  priority: text("priority").notNull(),
  assigneeId: text("assigneeId"),
  labelIds: text("labelIds").notNull(),
  estimate: real("estimate"),
  dueAt: text("dueAt"),
  parentId: text("parentId"),
  createdBy: text("createdBy").notNull(),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
});

export const mediaAssets = sqliteTable("media_asset", {
  id: text("id").primaryKey(),
  workspaceId: text("workspaceId").notNull(),
  r2Key: text("r2Key").notNull(),
  contentType: text("contentType").notNull(),
  byteSize: integer("byteSize").notNull(),
  filename: text("filename").notNull(),
  uploadedBy: text("uploadedBy").notNull(),
  createdAt: text("createdAt").notNull(),
});
