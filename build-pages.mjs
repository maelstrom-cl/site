import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const output = "dist/pages";
const formAction = 'action="/api/solicitudes"';
const handler = 'action="https://maelstrom-ingenieria-gas.handresh.chatgpt.site/api/solicitudes"';

const html = await readFile("index.html", "utf8");
assert.equal(html.split(formAction).length, 2, "No se encontró la acción del formulario original.");
await mkdir(output, { recursive: true });
await writeFile(output + "/index.html", html.replace(formAction, handler));
await Promise.all([
  "estilos.css",
  "sitio.js",
  "maelstrom-remolino.png",
  "portada.jpg",
  "domiciliaria.jpg",
  "comercial.jpg",
  "industrial.jpg",
  "nosotros.jpg"
].map(file => copyFile(file, output + "/" + file)));


