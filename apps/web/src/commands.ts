import { Command } from "@effect/ui";
import * as Domain from "@kyokai/domain";
import { Effect, Schema } from "effect";
import * as api from "./api.ts";
import { AppMessage } from "./messages.ts";

class LoadSession extends Command.Service<LoadSession>()("app/LoadSession", {
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(() =>
    api.loadSession().pipe(
      Effect.match({
        onSuccess: (session) => AppMessage.SucceededLoadSession({ session }),
        onFailure: (error) => AppMessage.FailedLoad({ reason: String(error) }),
      }),
    ),
  );
}
export { LoadSession };

class SignIn extends Command.Service<SignIn>()("app/SignIn", {
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(() =>
    api.signIn().pipe(
      Effect.match({
        onSuccess: (session) => AppMessage.SucceededSignIn({ session }),
        onFailure: (error) => AppMessage.FailedAction({ reason: String(error) }),
      }),
    ),
  );
}
export { SignIn };

class LoadProjects extends Command.Service<LoadProjects>()("app/LoadProjects", {
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(() =>
    Effect.all([api.listProjects(), api.listIssues(null)]).pipe(
      Effect.match({
        onSuccess: ([projects, issues]) => AppMessage.SucceededLoadProjects({ projects, issues }),
        onFailure: (error) => AppMessage.FailedLoad({ reason: String(error) }),
      }),
    ),
  );
}
export { LoadProjects };

class IssueCreated extends Command.Service<IssueCreated>()("app/IssueCreated", {
  args: { title: Schema.String, projectId: Schema.NullOr(Schema.String) },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(({ title, projectId }) =>
    api.createIssue(title, projectId).pipe(
      Effect.match({
        onSuccess: (issue) => AppMessage.SucceededCreateIssue({ issue }),
        onFailure: (error) => AppMessage.FailedAction({ reason: String(error) }),
      }),
    ),
  );
}
export { IssueCreated };

class ProjectCreated extends Command.Service<ProjectCreated>()("app/ProjectCreated", {
  args: { name: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(({ name }) =>
    api.createProject(name, name.slice(0, 3).toUpperCase()).pipe(
      Effect.match({
        onSuccess: (project) => AppMessage.SucceededCreateProject({ project }),
        onFailure: (error) => AppMessage.FailedAction({ reason: String(error) }),
      }),
    ),
  );
}
export { ProjectCreated };

class IssueTransitioned extends Command.Service<IssueTransitioned>()("app/IssueTransitioned", {
  args: { id: Schema.String, event: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(({ id, event }) =>
    api.transitionIssue(id, event).pipe(
      Effect.match({
        onSuccess: (result) =>
          AppMessage.SucceededTransition({
            id: Schema.decodeSync(Domain.IssueId)(result.id),
            stateId: Schema.decodeSync(Domain.IssueStateId)(result.stateId),
            group: result.group,
          }),
        onFailure: (error) => AppMessage.FailedAction({ reason: String(error) }),
      }),
    ),
  );
}
export { IssueTransitioned };
