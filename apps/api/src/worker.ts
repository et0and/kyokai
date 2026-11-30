import type { Env } from "./env";
import { makeHttpHandler } from "./http";

export default {
  fetch: (request: Request, env: Env): Promise<Response> => makeHttpHandler(env)(request),
};
