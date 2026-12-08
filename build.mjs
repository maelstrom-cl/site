import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";

const sources = [
  ["/", "index.html", "text/html; charset=utf-8"],
  ["/estilos.css", "estilos.css", "text/css; charset=utf-8"],
  ["/sitio.js", "sitio.js", "text/javascript; charset=utf-8"],
  ["/maelstrom-remolino.png", "maelstrom-remolino.png", "image/png"],
  ...["portada", "domiciliaria", "comercial", "industrial", "nosotros"].map(name =>
    ["/" + name + ".jpg", name + ".jpg", "image/jpeg"])
];
const assets = await Promise.all(sources.map(async ([route, file, type]) =>
  [route, { type, data: (await readFile(file)).toString("base64") }]
));
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
const worker = await readFile("worker.mjs", "utf8");
await writeFile("dist/server/index.js", "const assets = new Map(" + JSON.stringify(assets) + ");\n" + worker);
