import { betterAuth } from "better-auth";
import type { Env } from "./env";

export const createAuth = (env: Env) =>
  betterAuth({
    appName: "kyōkai",
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    trustedOrigins:
      env.APP_URL === undefined || env.APP_URL === ""
        ? ["https://*.workers.dev", "http://localhost:5173", "http://127.0.0.1:5173"]
        : [env.APP_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    socialProviders: {
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
    },
  });
