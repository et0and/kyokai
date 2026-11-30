import { Effect } from "effect";
import { createAuth } from "./auth.ts";
import { makeD1Repository, makeR2ObjectStore } from "./d1.ts";
import type { Env } from "./env.ts";
import { handle } from "./handler.ts";
import { ObjectStore, Repository } from "./services.ts";

const withCors = (response: Response, origin: string): Response => {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", origin);
  headers.set("access-control-allow-credentials", "true");
  headers.set("access-control-allow-headers", "content-type");
  headers.set("access-control-allow-methods", "GET,POST,PUT,OPTIONS");
  headers.set("vary", "Origin");
  return new Response(response.body, { status: response.status, headers });
};

export default {
  fetch: (request: Request, env: Env): Promise<Response> => {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/api/auth")) {
      return createAuth(env)
        .handler(request)
        .then((response) => withCors(response, env.APP_URL));
    }
    return Effect.runPromise(
      handle(request).pipe(
        Effect.provideService(Repository, makeD1Repository(env)),
        Effect.provideService(ObjectStore, makeR2ObjectStore(env)),
      ),
    ).then((response) => withCors(response, env.APP_URL));
  },
};
