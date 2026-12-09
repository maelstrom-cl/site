import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { publicAssets, renderPages } from "./render.mjs";

const output = "dist/pages";
for (const [file, html] of await renderPages({ forGithub: true })) {
  const destination = join(output, file);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, html);
}
await Promise.all(publicAssets.map(file => copyFile(file, join(output, file))));
