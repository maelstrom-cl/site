import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { DatabaseSync } from "node:sqlite";
import worker from "./dist/server/index.js";

const db = new DatabaseSync("solicitudes-local.sqlite");
if (!db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'solicitudes'").get()) {
  db.exec(await readFile("drizzle/0000_solicitudes.sql", "utf8"));
}
const columns = db.prepare("PRAGMA table_info(solicitudes)").all();
if (!columns.some(column => column.name === "especialidad")) {
  db.exec(await readFile("drizzle/0001_especialidad_solicitud.sql", "utf8"));
}
db.exec(await readFile("drizzle/0002_chat_usage.sql", "utf8"));
if (!columns.some(column => column.name === "correo_aceptado_en")) {
  db.exec(await readFile("drizzle/0003_solicitud_correo.sql", "utf8"));
}
const env = {
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  COTIZACIONES_FORM_ID: process.env.COTIZACIONES_FORM_ID,
  COTIZACIONES_TURNSTILE_SITE_KEY: process.env.COTIZACIONES_TURNSTILE_SITE_KEY,
  DB: { prepare: sql => ({ bind: (...args) => ({ run: () => db.prepare(sql).run(...args) }) }) },
  CONTACTO_EMAIL: process.env.CONTACTO_EMAIL,
  CONTACTO_TELEFONO: process.env.CONTACTO_TELEFONO
};
const origin = "http://127.0.0.1:4173";

createServer(async (incoming, outgoing) => {
  try {
    const options = { method: incoming.method, headers: incoming.headers };
    if (incoming.method !== "GET" && incoming.method !== "HEAD") {
      options.body = Readable.toWeb(incoming);
      options.duplex = "half";
    }
    const response = await worker.fetch(new Request(origin + incoming.url, options), env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) await pipeline(Readable.fromWeb(response.body), outgoing);
    else outgoing.end();
  } catch {
    if (outgoing.headersSent) outgoing.destroy();
    else outgoing.writeHead(500).end("Error interno");
  }
}).listen(4173, "127.0.0.1", () => console.log(origin));
