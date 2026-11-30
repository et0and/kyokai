import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Config from "effect/Config";
import { Effect } from "effect";

export default Alchemy.Stack(
  "kyokai",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const db = yield* Cloudflare.D1.Database("KyokaiDb", {
      migrations: "./apps/api/migrations",
    });
    const media = yield* Cloudflare.R2.Bucket("KyokaiMedia");

    const api = yield* Cloudflare.Worker("Api", {
      main: "./apps/api/src/worker.ts",
      env: {
        DB: db,
        MEDIA: media,
        BETTER_AUTH_SECRET: Config.Redacted("BETTER_AUTH_SECRET"),
        GITHUB_CLIENT_ID: Config.String("GITHUB_CLIENT_ID"),
        GITHUB_CLIENT_SECRET: Config.Redacted("GITHUB_CLIENT_SECRET"),
        APP_URL: Config.String("APP_URL").pipe(Config.withDefault("")),
      },
    });

    const web = yield* Cloudflare.Website.Vite("Web", {
      rootDir: "apps/web",
      env: { VITE_API_URL: api.url, VITE_API_MODE: "prod" },
    });

    return { apiUrl: api.url, webUrl: web.url };
  }),
);
