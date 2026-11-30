import { Effect } from "effect";
import { createAuth } from "./auth.ts";
import { makeD1Repository, makeR2ObjectStore } from "./d1.ts";
import type { Env } from "./env.ts";
import { handle } from "./handler.ts";
import { ObjectStore, Repository } from "./services.ts";

export default {
  fetch: (request: Request, env: Env): Promise<Response> => {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/api/auth")) {
      return createAuth(env).handler(request);
    }
    return Effect.runPromise(
      handle(request).pipe(
        Effect.provideService(Repository, makeD1Repository(env)),
        Effect.provideService(ObjectStore, makeR2ObjectStore(env)),
      ),
    );
  },
};
