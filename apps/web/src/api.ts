import * as Domain from "@kyokai/domain";
import { Data, Effect, Schema } from "effect";

class ApiClientError extends Data.TaggedError("ApiClientError")<{
  readonly message: string;
}> {}

export interface Session {
  readonly viewer: Domain.Viewer;
  readonly config: Domain.TenantConfig;
}

const SessionPayload = Schema.Struct({
  viewer: Domain.Viewer,
  config: Domain.TenantConfig,
});

const base = () => import.meta.env.VITE_API_URL ?? "";

const request = (path: string, init?: RequestInit) =>
  Effect.tryPromise({
    try: () =>
      fetch(`${base()}${path}`, {
        ...init,
        credentials: "include",
        headers: {
          "content-type": "application/json",
          ...init?.headers,
        },
      }),
    catch: (cause) => new ApiClientError({ message: String(cause) }),
  });

const responseJson = (response: Response) =>
  Effect.tryPromise({
    try: () => response.json() as Promise<unknown>,
    catch: (cause) => new ApiClientError({ message: String(cause) }),
  });

const expectOk = (response: Response) =>
  response.ok
    ? Effect.succeed(response)
    : Effect.fail(new ApiClientError({ message: `Request failed with ${response.status}` }));

export const loadSession = () =>
  Effect.flatMap(Effect.flatMap(request("/api/session"), expectOk), (response) =>
    Effect.flatMap(responseJson(response), (value) =>
      Schema.decodeUnknownEffect(SessionPayload)(value),
    ),
  );

const signInWithGitHub = () =>
  Effect.flatMap(
    Effect.flatMap(
      request("/api/auth/sign-in/social?provider=github", { method: "POST" }),
      expectOk,
    ),
    (response) =>
      Effect.flatMap(
        Effect.flatMap(responseJson(response), (value) =>
          Effect.catch(
            Schema.decodeUnknownEffect(Schema.Struct({ url: Schema.String }))(value),
            () =>
              Effect.succeed({
                url: `${base()}/api/auth/sign-in/social?provider=github`,
              }),
          ),
        ),
        (parsed) => Effect.sync(() => window.location.assign(parsed.url)),
      ),
  );

export const signIn = () =>
  import.meta.env.VITE_API_MODE === "dev"
    ? Effect.flatMap(
        Effect.flatMap(request("/api/dev-login", { method: "POST", body: "{}" }), expectOk),
        loadSession,
      )
    : Effect.flatMap(signInWithGitHub(), () => Effect.never);

export const listProjects = () =>
  Effect.flatMap(Effect.flatMap(request("/api/projects"), expectOk), (response) =>
    Effect.flatMap(responseJson(response), (value) =>
      Schema.decodeUnknownEffect(Schema.Array(Domain.Project))(value),
    ),
  );

export const listIssues = (projectId: string | null) => {
  const query = projectId === null ? "" : `?projectId=${projectId}`;
  return Effect.flatMap(Effect.flatMap(request(`/api/issues${query}`), expectOk), (response) =>
    Effect.flatMap(responseJson(response), (value) =>
      Schema.decodeUnknownEffect(Schema.Array(Domain.Issue))(value),
    ),
  );
};

export const createProject = (name: string, key: string) =>
  Effect.flatMap(
    Effect.flatMap(
      request("/api/projects", {
        method: "POST",
        body: JSON.stringify({ name, key, description: "" }),
      }),
      expectOk,
    ),
    (response) =>
      Effect.flatMap(responseJson(response), (value) =>
        Schema.decodeUnknownEffect(Domain.Project)(value),
      ),
  );

export const createIssue = (title: string, projectId: string | null) =>
  Effect.flatMap(
    Effect.flatMap(
      request("/api/issues", {
        method: "POST",
        body: JSON.stringify({
          projectId,
          title,
          description: "",
          priority: "none",
        }),
      }),
      expectOk,
    ),
    (response) =>
      Effect.flatMap(responseJson(response), (value) =>
        Schema.decodeUnknownEffect(Domain.Issue)(value),
      ),
  );

export const transitionIssue = (id: string, event: string) =>
  Effect.flatMap(
    Effect.flatMap(
      request(`/api/issues/${id}/transition`, {
        method: "POST",
        body: JSON.stringify({ event }),
      }),
      expectOk,
    ),
    (response) =>
      Effect.flatMap(responseJson(response), (value) =>
        Schema.decodeUnknownEffect(
          Schema.Struct({
            id: Schema.String,
            stateId: Schema.String,
            group: Schema.String,
          }),
        )(value),
      ),
  );
