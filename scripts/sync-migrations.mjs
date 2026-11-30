import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const source = "apps/api/drizzle";
const target = "apps/api/migrations";

const files = (await readdir(source)).filter((file) => file.endsWith(".sql")).sort();

const sql = (await Promise.all(files.map((file) => readFile(join(source, file), "utf8")))).join(
  "\n",
);

await mkdir(target, { recursive: true });
await writeFile(join(target, "0001_init.sql"), sql);
console.log(`wrote ${files.length} drizzle migration(s) to ${target}/0001_init.sql`);
