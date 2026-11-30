import * as Domain from "@kyokai/domain";
import { Data, Effect, Layer, Schema } from "effect";
import { FetchHttpClient, HttpBody, HttpClient, HttpClientResponse } from "effect/http";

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
const headers = { "content-type": "application/json" };

const clientLayer = Layer.mergeAll(
  FetchHttpClient.layer,
  Layer.succeed(FetchHttpClient.RequestInit, { credentials: "include" }),
);

const withClient = <A, E>(effect: Effect.Effect<A, E, HttpClient.HttpClient>) =>
  Effect.provide(effect, clientLayer);

const decode =
  <S extends Schema.Constraint>(schema: S) =>
  (response: HttpClientResponse.HttpClientResponse) =>
    Effect.flatMap(response.json, (value) =>
      Schema.decodeUnknownEffect(schema)(value).pipe(
        Effect.mapError((cause) => new ApiClientError({ message: String(cause) })),
      ),
    );

export const loadSession = () =>
  withClient(
    Effect.flatMap(HttpClient.get(`${base()}/api/session`, { headers }), decode(SessionPayload)),
  );

const signInWithGitHub = () =>
  withClient(
    Effect.flatMap(
      HttpClient.post(`${base()}/api/auth/sign-in/social`, {
        headers,
        body: HttpBody.jsonUnsafe({ provider: "github" }),
      }),
      decode(Schema.Struct({ url: Schema.String })),
    ),
  ).pipe(Effect.flatMap((result) => Effect.sync(() => window.location.assign(result.url))));

export const signIn = () =>
  import.meta.env.VITE_API_MODE === "dev"
    ? withClient(
        Effect.flatMap(
          HttpClient.post(`${base()}/api/dev-login`, {
            headers,
            body: HttpBody.jsonUnsafe({}),
          }),
          () => loadSession(),
        ),
      )
    : Effect.flatMap(signInWithGitHub(), () => Effect.never);

export const listProjects = () =>
  withClient(
    Effect.flatMap(
      HttpClient.get(`${base()}/api/projects`, { headers }),
      decode(Schema.Array(Domain.Project)),
    ),
  );

export const listIssues = (projectId: string | null) => {
  const query = projectId === null ? "" : `?projectId=${projectId}`;
  return withClient(
    Effect.flatMap(
      HttpClient.get(`${base()}/api/issues${query}`, { headers }),
      decode(Schema.Array(Domain.Issue)),
    ),
  );
};

export const createProject = (name: string, key: string) =>
  withClient(
    Effect.flatMap(
      HttpClient.post(`${base()}/api/projects`, {
        headers,
        body: HttpBody.jsonUnsafe({ name, key, description: "" }),
      }),
      decode(Domain.Project),
    ),
  );

export const createIssue = (title: string, projectId: string | null) =>
  withClient(
    Effect.flatMap(
      HttpClient.post(`${base()}/api/issues`, {
        headers,
        body: HttpBody.jsonUnsafe({
          projectId,
          title,
          description: "",
          priority: "none",
        }),
      }),
      decode(Domain.Issue),
    ),
  );

export const transitionIssue = (id: string, event: string) =>
  withClient(
    Effect.flatMap(
      HttpClient.post(`${base()}/api/issues/${id}/transition`, {
        headers,
        body: HttpBody.jsonUnsafe({ event }),
      }),
      decode(
        Schema.Struct({
          id: Schema.String,
          stateId: Schema.String,
          group: Schema.String,
        }),
      ),
    ),
  );
