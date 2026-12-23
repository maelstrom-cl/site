import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { publicAssets, renderPages } from "./render.mjs";

const types = {
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  pdf: "application/pdf"
};
const assets = await Promise.all(publicAssets.map(async file =>
  ["/" + file, { type: types[file.split(".").pop()], data: (await readFile(file)).toString("base64") }]
));
for (const [file, html] of await renderPages()) {
  const route = "/" + file.replace(/index\.html$/, "");
  assets.push([route, { type: "text/html; charset=utf-8", data: Buffer.from(html).toString("base64") }]);
}
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
const worker = await readFile("worker.mjs", "utf8");
const chatServer = await readFile("chat-server.mjs", "utf8");
await writeFile("dist/server/index.js", "const assets = new Map(" + JSON.stringify(assets) + ");\n" + chatServer + "\n" + worker);
