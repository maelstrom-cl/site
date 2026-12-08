import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const output = "dist/pages";
const form = /<form id="solicitud"(?=\s|>)[\s\S]*?<\/form>/;
const contact = `<div class="form">
      <h3>Solicitar cotización</h3>
      <p class="form-note">Completa y envía tu solicitud en el sitio de MAELSTROM.</p>
      <a class="button primary" href="https://maelstrom-ingenieria-gas.handresh.chatgpt.site/#contacto">Abrir formulario de cotización</a>
    </div>`;

const html = await readFile("index.html", "utf8");
assert.ok(form.test(html), "No se encontró el formulario original.");
await mkdir(output, { recursive: true });
await writeFile(output + "/index.html", html.replace(form, contact));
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


