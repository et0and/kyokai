import { betterAuth } from "better-auth";
import type { Env } from "./env.ts";

export const createAuth = (env: Env) =>
  betterAuth({
    appName: "kyōkai",
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    trustedOrigins: [env.APP_URL],
    socialProviders: {
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
    },
  });
