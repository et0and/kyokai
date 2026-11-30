import { UiSchema } from "@effect/ui";
import * as Domain from "@kyokai/domain";
import { Schema } from "effect";

export const ViewKind = Schema.Literals(["projects", "issues", "board"]);
export type ViewKind = Schema.Schema.Type<typeof ViewKind>;

export const Session = Schema.Struct({
  viewer: Domain.Viewer,
  config: Domain.TenantConfig,
});
export type Session = Schema.Schema.Type<typeof Session>;

export const AppModel = Schema.Struct({
  phase: Schema.Literals(["loading", "ready", "error"]),
  session: Schema.NullOr(Session),
  projects: Schema.Array(Domain.Project),
  issues: Schema.Array(Domain.Issue),
  view: ViewKind,
  activeProjectId: Schema.NullOr(Schema.String),
  selectedIssueId: Schema.NullOr(Schema.String),
  draftTitle: Schema.String,
  draftProjectName: Schema.String,
  error: Schema.String,
});
export type AppModelType = Schema.Schema.Type<typeof AppModel>;

export const AppMessage = UiSchema.TaggedEnum({
  SucceededLoadSession: { session: Session },
  SucceededLoadProjects: {
    projects: Schema.Array(Domain.Project),
    issues: Schema.Array(Domain.Issue),
  },
  FailedLoad: { reason: Schema.String },
  ClickedSignIn: {},
  SucceededSignIn: { session: Session },
  ClickedView: { view: ViewKind },
  ClickedProject: { id: Schema.String },
  ClickedIssue: { id: Schema.String },
  UpdatedDraftTitle: { value: Schema.String },
  UpdatedProjectName: { value: Schema.String },
  ClickedCreateIssue: {},
  SucceededCreateIssue: { issue: Domain.Issue },
  ClickedCreateProject: {},
  SucceededCreateProject: { project: Domain.Project },
  ClickedTransition: { event: Schema.String },
  DroppedOnColumn: { issueId: Domain.IssueId, group: Domain.StateGroup },
  SucceededTransition: {
    id: Domain.IssueId,
    stateId: Domain.IssueStateId,
    group: Schema.String,
  },
  FailedAction: { reason: Schema.String },
});
