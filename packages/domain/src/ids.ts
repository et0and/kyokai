import * as Schema from "effect/Schema";

export const WorkspaceId = Schema.brand("WorkspaceId")(Schema.NonEmptyString);
export type WorkspaceId = Schema.Schema.Type<typeof WorkspaceId>;

export const UserId = Schema.brand("UserId")(Schema.NonEmptyString);
export type UserId = Schema.Schema.Type<typeof UserId>;

export const ProjectId = Schema.brand("ProjectId")(Schema.NonEmptyString);
export type ProjectId = Schema.Schema.Type<typeof ProjectId>;

export const IssueId = Schema.brand("IssueId")(Schema.NonEmptyString);
export type IssueId = Schema.Schema.Type<typeof IssueId>;

export const IssueStateId = Schema.brand("IssueStateId")(Schema.NonEmptyString);
export type IssueStateId = Schema.Schema.Type<typeof IssueStateId>;

export const LabelId = Schema.brand("LabelId")(Schema.NonEmptyString);
export type LabelId = Schema.Schema.Type<typeof LabelId>;

export const MediaAssetId = Schema.brand("MediaAssetId")(
  Schema.NonEmptyString,
);
export type MediaAssetId = Schema.Schema.Type<typeof MediaAssetId>;

export const FieldDefId = Schema.brand("FieldDefId")(Schema.NonEmptyString);
export type FieldDefId = Schema.Schema.Type<typeof FieldDefId>;
