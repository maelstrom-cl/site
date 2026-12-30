const tipos = new Set(["Domiciliaria", "Comercial", "Industrial", "Por definir"]);
const servicios = new Set(["Instalación nueva", "Planimetría", "Revisión técnica", "Modificación",
  "Memoria de cálculo", "Corrección de observaciones", "Tramitación SEC", "Consulta por proyectos", "Otros"]);

const especialidades = new Set(["gas", "hidraulica"]);
const githubPagesOrigins = new Set(["https://maelstrom-cl.github.io", "https://dev.maelstrom.cl"]);

const securityHeaders = {
  "Content-Security-Policy": "default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function apiHeaders(origin) {
  const headers = { ...securityHeaders, "Cache-Control": "no-store", Vary: "Origin" };
  if (githubPagesOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status = 200, origin) {
  return Response.json(data, { status, headers: apiHeaders(origin) });
}

async function notificarSolicitud(env, origin, datos, captcha) {
  const { folio, nombre, email, telefono, comuna, tipo, servicio, descripcion, especialidad } = datos;
  const area = especialidad === "gas" ? "Gas" : "Agua potable";
  try {
    const response = await fetch("https://formspree.io/f/" + env.COTIZACIONES_FORM_ID, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Referer: new URL("/", origin).href },
      body: JSON.stringify({
        subject: `Cotización de ${area} · ${folio}`,
        email,
        Folio: folio,
        Especialidad: area,
        name: nombre,
        "Teléfono": telefono || "Sin teléfono",
        Comuna: comuna,
        "Tipo de instalación": tipo,
        Servicio: servicio,
        message: descripcion,
        ...(captcha ? { "cf-turnstile-response": captcha } : {})
      }),
      redirect: "error",
      signal: AbortSignal.timeout(8000)
    });
    await response.body?.cancel();
    if (!response.ok) {
      console.warn("El servicio de cotizaciones rechazó el envío", datos.folio, response.status);
      return;
    }
  } catch {
    console.warn("No se pudo conectar al servicio de cotizaciones", folio);
    return;
  }
  try {
    await env.DB.prepare("UPDATE solicitudes SET correo_aceptado_en = CURRENT_TIMESTAMP WHERE folio = ?")
      .bind(folio).run();
  } catch {
    console.warn("No se pudo guardar el estado del correo", folio);
  }
}

async function solicitud(request, env, ctx) {
  const origin = request.headers.get("Origin");
  const fail = (error, status = 400) => json({ error }, status, origin);
  if (origin !== new URL(request.url).origin && !githubPagesOrigins.has(origin)) {
    return fail("Abre el formulario desde nuestro sitio.", 403);
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) {
    return fail("Formato de solicitud no válido.", 415);
  }
  if (!request.body) return fail("Completa los datos de la solicitud.");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let encoded = "";
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 35000) {
        await reader.cancel();
        return fail("La solicitud supera el límite permitido.", 413);
      }
      encoded += decoder.decode(value, { stream: true });
    }
    encoded += decoder.decode();
  } catch {
    return fail("No pudimos leer los datos de la solicitud.");
  }

  const body = new URLSearchParams(encoded);
  const get = field => (body.get(field) ?? "").trim();
  if (get("website")) return fail("No pudimos validar la solicitud.");
  const captcha = env.COTIZACIONES_TURNSTILE_SITE_KEY ? get("cf-turnstile-response") : "";
  if (env.COTIZACIONES_TURNSTILE_SITE_KEY && (!captcha || captcha.length > 2048)) {
    return fail("Completa la verificación de seguridad e inténtalo de nuevo.");
  }
  const nombre = get("nombre");
  const email = get("email");
  const telefono = get("telefono");
  const comuna = get("comuna");
  const tipo = get("tipo");
  const especialidad = body.has("especialidad") ? get("especialidad") : "gas";
  const servicio = get("servicio");
  const descripcion = get("descripcion");
  if (!nombre || nombre.length > 100 || !comuna || comuna.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150 || telefono.length > 40 ||
      !especialidades.has(especialidad) || !tipos.has(tipo) || !servicios.has(servicio) || !descripcion || descripcion.length > 2500) {
    return fail("Revisa los campos obligatorios y el correo electrónico.");
  }

  const folio = crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
  try {
    await env.DB.prepare(
      "INSERT INTO solicitudes (folio, nombre, email, telefono, comuna, tipo, servicio, descripcion, especialidad) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(folio, nombre, email, telefono || null, comuna, tipo, servicio, descripcion, especialidad).run();
  } catch {
    return fail("No pudimos registrar la solicitud. Vuelve a intentarlo en unos minutos.", 503);
  }
  if (/^[a-z0-9]+$/i.test(env.COTIZACIONES_FORM_ID ?? "")) {
    const envio = notificarSolicitud(env, origin, { folio, nombre, email, telefono, comuna, tipo, servicio, descripcion, especialidad }, captcha);
    if (ctx) ctx.waitUntil(envio);
    else await envio;
  }
  if (!request.headers.get("Accept")?.includes("application/json")) {
    return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><title>Solicitud recibida</title><h1>Solicitud recibida</h1><p>Folio ' + folio + '</p><a href="/#contacto">Volver al sitio</a></html>',
      { status: 201, headers: { ...securityHeaders, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  return json({ folio }, 201, origin);
}

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === "/api/chat" && request.method === "POST") return chat(request, env);
    if (path === "/api/solicitudes" && request.method === "POST") return solicitud(request, env, ctx);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ error: "Método no permitido." }, 405);
    }
    if (path === "/api/contacto") {
      return json({ email: env.CONTACTO_EMAIL ?? null, telefono: env.CONTACTO_TELEFONO ?? null,
        turnstileSiteKey: env.COTIZACIONES_TURNSTILE_SITE_KEY ?? null }, 200, request.headers.get("Origin"));
    }
    if (path === "/gas" || path === "/hidraulica" || path === "/integridad") {
      const canonical = new URL(request.url);
      canonical.pathname += "/";
      return Response.redirect(canonical, 308);
    }
    const route = path.replace(/\/index\.html$/, "/");
    const asset = assets.get(route);
    if (!asset) return json({ error: "Página no encontrada." }, 404);
    const headers = { ...securityHeaders, "Content-Type": asset.type, "Cache-Control": asset.type.startsWith("text/html") ? "no-cache" : "public, max-age=300" };
    if (env.COTIZACIONES_TURNSTILE_SITE_KEY && (route === "/gas/" || route === "/hidraulica/")) {
      headers["Content-Security-Policy"] += "; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com";
    }
    return new Response(request.method === "HEAD" ? null : Uint8Array.from(atob(asset.data), character => character.charCodeAt(0)), {
      headers
    });
  }
};

