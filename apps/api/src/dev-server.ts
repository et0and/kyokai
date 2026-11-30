import { createServer } from "node:http";
import { Effect } from "effect";
import { handle } from "./handler.ts";
import { makeMemoryObjectStore, makeMemoryRepository } from "./memory.ts";
import { ObjectStore, Repository } from "./services.ts";

const port = Number(process.env.PORT ?? 8787);
const repository = makeMemoryRepository();
const store = makeMemoryObjectStore();

createServer((request, response) => {
  const chunks: Array<Buffer> = [];
  request.on("data", (chunk: Buffer) => chunks.push(chunk));
  request.on("end", () => {
    const webRequest = new Request(`http://127.0.0.1:${port}${request.url ?? "/"}`, {
      method: request.method ?? "GET",
      headers: request.headers as HeadersInit,
      body: request.method === "GET" || request.method === "HEAD" ? null : Buffer.concat(chunks),
    });
    Effect.runPromise(
      handle(webRequest).pipe(
        Effect.provideService(Repository, repository),
        Effect.provideService(ObjectStore, store),
      ),
    )
      .then(async (result) => {
        response.writeHead(result.status, Object.fromEntries(result.headers));
        response.end(Buffer.from(await result.arrayBuffer()));
      })
      .catch(() => {
        response.writeHead(500);
        response.end("Internal error");
      });
  });
}).listen(port, "127.0.0.1", () => {
  process.stdout.write(`kyōkai api listening on http://127.0.0.1:${port}\n`);
});
