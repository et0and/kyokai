import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { handle } from "../handler.ts";
import { makeMemoryObjectStore, makeMemoryRepository } from "../memory.ts";
import { ObjectStore, Repository } from "../services.ts";

const makeRun = () => {
  const repository = makeMemoryRepository();
  const store = makeMemoryObjectStore();
  return async (request: Request): Promise<Response> =>
    Effect.runPromise(
      handle(request).pipe(
        Effect.provideService(Repository, repository),
        Effect.provideService(ObjectStore, store),
      ),
    );
};

const signedIn = (path: string, init?: RequestInit) =>
  new Request(`http://localhost:8787${path}`, {
    ...init,
    headers: {
      cookie: "kyokai_session=dev-demo",
      "content-type": "application/json",
      ...init?.headers,
    },
  });

describe("api", () => {
  const run = makeRun();
  it("refuses a session request without a sign-in cookie", async () => {
    const response = await run(new Request("http://localhost:8787/api/session"));
    expect(response.status).toBe(401);
  });

  it("returns the tenant config to a signed-in viewer", async () => {
    const response = await run(signedIn("/api/session"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      viewer: { workspaceId: string };
      config: { branding: { productName: string }; states: Array<unknown> };
    };
    expect(body.config.branding.productName).toBe("kyōkai");
    expect(body.config.states.length).toBeGreaterThan(0);
  });

  it("creates a project, then lists it", async () => {
    const created = await run(
      signedIn("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: "Website",
          key: "WEB",
          description: "Public site",
        }),
      }),
    );
    expect(created.status).toBe(201);

    const listed = await run(signedIn("/api/projects"));
    const projects = (await listed.json()) as Array<{ name: string }>;
    expect(projects.map((project) => project.name)).toContain("Website");
  });

  it("rejects a transition the issue machine does not allow", async () => {
    const created = await run(
      signedIn("/api/issues", {
        method: "POST",
        body: JSON.stringify({
          projectId: null,
          title: "Fix login",
          description: "",
          priority: "high",
        }),
      }),
    );
    const issue = (await created.json()) as { id: string };

    const rejected = await run(
      signedIn(`/api/issues/${issue.id}/transition`, {
        method: "POST",
        body: JSON.stringify({ event: "Complete" }),
      }),
    );
    expect(rejected.status).toBe(409);
  });

  it("stores uploaded media under the tenant key and reads it back", async () => {
    const presigned = await run(
      signedIn("/api/media/presign", {
        method: "POST",
        body: JSON.stringify({
          filename: "screenshot.png",
          contentType: "image/png",
          byteSize: 5,
        }),
      }),
    );
    expect(presigned.status).toBe(200);
    const signed = (await presigned.json()) as {
      assetId: string;
      key: string;
    };
    expect(signed.key).toContain(`ws-kyokai/${signed.assetId}/`);

    const uploaded = await run(
      signedIn(`/api/media/upload?key=${signed.key}`, {
        method: "PUT",
        body: "image",
        headers: { "content-type": "image/png" },
      }),
    );
    expect(uploaded.status).toBe(200);

    const confirmed = await run(
      signedIn("/api/media/confirm", {
        method: "POST",
        body: JSON.stringify({
          assetId: signed.assetId,
          key: signed.key,
          contentType: "image/png",
          byteSize: 5,
          filename: "screenshot.png",
        }),
      }),
    );
    expect(confirmed.status).toBe(201);

    const fetched = await run(signedIn(`/api/media/${signed.assetId}`));
    expect(fetched.status).toBe(200);
    expect(fetched.headers.get("content-type")).toBe("image/png");
  });

  it("rejects an upload key from another tenant", async () => {
    const response = await run(
      signedIn("/api/media/upload?key=workspaces/other/key", {
        method: "PUT",
        body: "data",
      }),
    );
    expect(response.status).toBe(403);
  });
});
