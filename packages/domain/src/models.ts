import * as Schema from "effect/Schema";
import {
  FieldDefId,
  IssueId,
  IssueStateId,
  LabelId,
  MediaAssetId,
  ProjectId,
  UserId,
  WorkspaceId,
} from "./ids.ts";

export const MemberRole = Schema.Literals(["owner", "admin", "member"]);
export type MemberRole = Schema.Schema.Type<typeof MemberRole>;

export const Priority = Schema.Literals(["none", "low", "medium", "high", "urgent"]);
export type Priority = Schema.Schema.Type<typeof Priority>;

export const StateGroup = Schema.Literals([
  "backlog",
  "unstarted",
  "started",
  "completed",
  "cancelled",
]);
export type StateGroup = Schema.Schema.Type<typeof StateGroup>;

export const ProjectState = Schema.Literals([
  "planned",
  "in-progress",
  "paused",
  "completed",
  "cancelled",
]);
export type ProjectState = Schema.Schema.Type<typeof ProjectState>;

export const FieldType = Schema.Literals(["text", "number", "select", "date", "person"]);
export type FieldType = Schema.Schema.Type<typeof FieldType>;

export const Workspace = Schema.Struct({
  id: WorkspaceId,
  slug: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  ownerId: UserId,
  createdAt: Schema.DateFromString,
});
export type Workspace = Schema.Schema.Type<typeof Workspace>;

export const Member = Schema.Struct({
  id: Schema.NonEmptyString,
  workspaceId: WorkspaceId,
  userId: UserId,
  role: MemberRole,
  joinedAt: Schema.DateFromString,
});
export type Member = Schema.Schema.Type<typeof Member>;

export const Project = Schema.Struct({
  id: ProjectId,
  workspaceId: WorkspaceId,
  key: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  description: Schema.String,
  state: ProjectState,
  priority: Priority,
  leadId: Schema.NullOr(UserId),
  startAt: Schema.NullOr(Schema.DateFromString),
  targetAt: Schema.NullOr(Schema.DateFromString),
  createdAt: Schema.DateFromString,
});
export type Project = Schema.Schema.Type<typeof Project>;

export const IssueState = Schema.Struct({
  id: IssueStateId,
  workspaceId: WorkspaceId,
  name: Schema.NonEmptyString,
  color: Schema.NonEmptyString,
  group: StateGroup,
  position: Schema.Finite,
});
export type IssueState = Schema.Schema.Type<typeof IssueState>;

export const Label = Schema.Struct({
  id: LabelId,
  workspaceId: WorkspaceId,
  name: Schema.NonEmptyString,
  color: Schema.NonEmptyString,
});
export type Label = Schema.Schema.Type<typeof Label>;

export const Issue = Schema.Struct({
  id: IssueId,
  workspaceId: WorkspaceId,
  projectId: Schema.NullOr(ProjectId),
  number: Schema.Finite,
  title: Schema.NonEmptyString,
  description: Schema.String,
  stateId: IssueStateId,
  priority: Priority,
  assigneeId: Schema.NullOr(UserId),
  labelIds: Schema.Array(LabelId),
  estimate: Schema.NullOr(Schema.Finite),
  dueAt: Schema.NullOr(Schema.DateFromString),
  parentId: Schema.NullOr(IssueId),
  createdBy: UserId,
  createdAt: Schema.DateFromString,
  updatedAt: Schema.DateFromString,
});
export type Issue = Schema.Schema.Type<typeof Issue>;

export const Branding = Schema.Struct({
  workspaceId: WorkspaceId,
  productName: Schema.NonEmptyString,
  logoAssetId: Schema.NullOr(MediaAssetId),
  primaryColor: Schema.NonEmptyString,
  accentColor: Schema.NonEmptyString,
  fontFamily: Schema.NonEmptyString,
  customDomain: Schema.NullOr(Schema.NonEmptyString),
});
export type Branding = Schema.Schema.Type<typeof Branding>;

export const FeatureFlag = Schema.Struct({
  workspaceId: WorkspaceId,
  key: Schema.NonEmptyString,
  enabled: Schema.Boolean,
});
export type FeatureFlag = Schema.Schema.Type<typeof FeatureFlag>;

export const FieldDefinition = Schema.Struct({
  id: FieldDefId,
  workspaceId: WorkspaceId,
  name: Schema.NonEmptyString,
  type: FieldType,
  options: Schema.Array(Schema.String),
  position: Schema.Finite,
});
export type FieldDefinition = Schema.Schema.Type<typeof FieldDefinition>;

export const FieldValue = Schema.Struct({
  workspaceId: WorkspaceId,
  issueId: IssueId,
  fieldId: FieldDefId,
  value: Schema.Unknown,
});
export type FieldValue = Schema.Schema.Type<typeof FieldValue>;

export const MediaAsset = Schema.Struct({
  id: MediaAssetId,
  workspaceId: WorkspaceId,
  r2Key: Schema.NonEmptyString,
  contentType: Schema.NonEmptyString,
  byteSize: Schema.Finite,
  filename: Schema.NonEmptyString,
  uploadedBy: UserId,
  createdAt: Schema.DateFromString,
});
export type MediaAsset = Schema.Schema.Type<typeof MediaAsset>;

export const Viewer = Schema.Struct({
  userId: UserId,
  workspaceId: WorkspaceId,
  login: Schema.NonEmptyString,
  name: Schema.NonEmptyString,
  avatarUrl: Schema.NullOr(Schema.String),
});
export type Viewer = Schema.Schema.Type<typeof Viewer>;
