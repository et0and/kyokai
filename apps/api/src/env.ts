export interface Env {
  readonly DB: D1Database;
  readonly MEDIA: R2Bucket;
  readonly BETTER_AUTH_SECRET: string;
  readonly GITHUB_CLIENT_ID: string;
  readonly GITHUB_CLIENT_SECRET: string;
  readonly APP_URL?: string | undefined;
}
