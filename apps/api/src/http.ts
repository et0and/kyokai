import { Context, Effect, Layer } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { createAuth } from "./auth";
import { makeD1Repository, makeR2ObjectStore } from "./d1";
import type { Env } from "./env";
import { handle } from "./handler";
import { ObjectStore, Repository } from "./services";

const withCors = (response: Response, request: Request, env: Env): Response => {
  const origin =
    env.APP_URL === undefined || env.APP_URL === ""
      ? (request.headers.get("origin") ?? "")
      : env.APP_URL;
  const headers = new Headers(response.headers);
  if (origin !== "") headers.set("access-control-allow-origin", origin);
  headers.set("access-control-allow-credentials", "true");
  headers.set("access-control-allow-headers", "content-type");
  headers.set("access-control-allow-methods", "GET,POST,PUT,OPTIONS");
  headers.set("vary", "Origin");
  return new Response(response.body, { status: response.status, headers });
};

export const makeHttpHandler = (env: Env) => {
  const routes = HttpRouter.add("*", "/*", (effectRequest) =>
    Effect.gen(function* () {
      const webRequest = yield* HttpServerRequest.toWeb(effectRequest);
      const path = new URL(webRequest.url).pathname;
      const response = path.startsWith("/api/auth")
        ? yield* Effect.tryPromise(() => createAuth(env).handler(webRequest)).pipe(
            Effect.catch((error) => Effect.succeed(new Response(String(error), { status: 500 }))),
          )
        : yield* handle(webRequest);
      return HttpServerResponse.fromWeb(withCors(response, webRequest, env));
    }),
  );

  const appLayer = Layer.mergeAll(
    HttpRouter.layer,
    routes,
    Layer.succeed(Repository, makeD1Repository(env)),
    Layer.succeed(ObjectStore, makeR2ObjectStore(env)),
  );
  const { handler } = HttpRouter.toWebHandler(appLayer, {
    disableLogger: true,
  });
  return (request: Request): Promise<Response> => handler(request, Context.empty());
};
