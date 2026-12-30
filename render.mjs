import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const publicSite = "https://maelstrom-ingenieria-gas.handresh.chatgpt.site";
export const publicAssets = [
  "programa-integridad-maelstrom.pdf", "estilos.css", "chat.css", "chat.js", "marca-ui.css", "tema.css", "tema.js", "sitio.js", "maelstrom-ingenieria.svg",
  "favicon-maelstrom.svg", "favicon-maelstrom-light.svg", "favicon-maelstrom-dark.svg", "portada.jpg", "domiciliaria.jpg", "comercial.jpg", "industrial.jpg", "nosotros.jpg", "reunion-equipo.jpg",
  "portada-general.jpg", "portada-agua.jpg", "integridad-equipo.jpg", "agua-domicilio.jpg", "agua-comercial.jpg", "agua-industrial.jpg",
  "cocina-gas-domiciliaria.jpg"
];

const descriptions = {
  inicio: "Instalaciones de gas y agua potable para viviendas, comercios e industrias.",
  gas: "Diseño, ejecución y normalización de instalaciones de gas. Ingeniería y tramitación SEC.",
  hidraulica: "Diseño, ejecución y revisión de redes de agua potable para viviendas, comercios e industrias.",
  integridad: "Programa de Integridad y Ética Empresarial y canal de denuncias de MAELSTROM."
};
const titles = {
  inicio: "MAELSTROM Ingeniería | Gas y agua potable",
  gas: "Instalaciones de gas | MAELSTROM Ingeniería",
  hidraulica: "Instalaciones de agua potable | MAELSTROM Ingeniería",
  integridad: "Integridad y Ética Empresarial | MAELSTROM Ingeniería"
};

export async function renderPages({ forGithub = false } = {}) {
  const [base, home, water, integrity] = await Promise.all(["index.html", "home.html", "agua.html", "integridad.html"].map(file => readFile(file, "utf8")));
  const shell = base.match(/([\s\S]*?<\/head>)[\s\S]*?(<svg class="sprite"[\s\S]*)$/);
  const gas = base.match(/<main id="inicio">([\s\S]*?)(<section id="contacto"[\s\S]*?)<\/main>/);
  assert.ok(shell && gas, "La plantilla principal no tiene las regiones esperadas.");
  return new Map([
    ["index.html", page("inicio", home)],
    ["gas/index.html", page("gas", gas[1].trim())],
    ["hidraulica/index.html", page("hidraulica", water)],
    ["integridad/index.html", page("integridad", integrity)]
  ]);

  function page(area, content) {
    const prefix = area === "inicio" ? "" : "../";
    const homeHref = prefix || "./";
    const resource = name => prefix + name;
    const nav = (key, label, href) => `<a href="${href}"${area === key ? ' aria-current="page"' : ""}>${label}</a>`;
    const specialtyPage = area === "gas" || area === "hidraulica";
    const logo = `<img src="${resource("maelstrom-ingenieria.svg")}" width="296" height="51" alt="MAELSTROM Ingeniería y Construcción">`;
    const header = `<header class="header"><div class="wrap nav-wrap">
  <a class="brand" href="${homeHref}" aria-label="MAELSTROM Ingeniería, inicio">${logo}</a>
  <div class="header-tools">
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">☰</button>
  <nav id="nav" aria-label="Principal">
    ${nav("inicio", "Inicio", homeHref)}
    ${nav("gas", "Gas", resource("gas/"))}
    ${nav("hidraulica", "Agua potable", resource("hidraulica/"))}
    ${nav("integridad", "Integridad", resource("integridad/"))}
    ${!specialtyPage ? "" : '<a class="button primary nav-cta" href="#contacto">Solicitar cotización</a>'}
  </nav>
  <button class="theme-toggle" type="button" aria-label="Tema oscuro" aria-pressed="false" title="Cambiar a tema oscuro" hidden>
    <svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 15A8.4 8.4 0 0 1 9 3.8 8.5 8.5 0 1 0 20.2 15Z"/></svg>
    <svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg>
  </button>
  </div>
</div></header>`;
    const footer = `<footer class="dark"><div class="wrap footer">
  <address class="footer-contact">
    <ul>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
        <span class="sr-only">Dirección</span><span>Valdivia #300, oficina 1003, Los Ángeles</span>
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5Z"/></svg>
        <a href="tel:+56432638191"><span class="sr-only">Teléfono</span> +56 43 263 8191</a>
      </li>
      <li>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
        <a href="mailto:contacto@mstm.cl"><span class="sr-only">Correo electrónico</span> contacto@mstm.cl</a>
      </li>
    </ul>
  </address>
  <nav aria-label="Enlaces del sitio"><a href="${resource("gas/")}">Gas</a><a href="${resource("hidraulica/")}">Agua potable</a><a href="${resource("integridad/")}">Integridad</a><a href="${area === "integridad" ? homeHref + "#contacto" : "#contacto"}">Contacto</a></nav>
</div></footer>`;
    const head = shell[1]
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${descriptions[area]}">`)
      .replace(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#eef4fa">')
      .replace(/<title>.*?<\/title>/, `<title>${titles[area]}</title>`)
      .replace(/href="maelstrom-remolino.png" type="image\/png"/, `href="${resource("favicon-maelstrom-light.svg")}" type="image/svg+xml" sizes="any"`)
      .replace(/<link rel="stylesheet"[^>]*>/, `<script src="${resource("tema.js")}?v=3"></script><link rel="stylesheet" href="${resource("estilos.css")}?v=ingenieria"><link rel="stylesheet" href="${resource("marca-ui.css")}?v=cocina-gas"><link rel="stylesheet" href="${resource("tema.css")}?v=1">`)
      .replace("</head>", `<link rel="stylesheet" href="${resource("chat.css")}?v=indicador"><script src="${resource("chat.js")}?v=indicador" type="module"></script>\n</head>`)
      .replace(/src="sitio.js[^"]*"/, `src="${resource("sitio.js")}?v=verificacion-cotizaciones"`);
    const contact = specialtyPage ? renderContact(area) : "";
    const images = content.replace(/src="([\w-]+\.jpg)"/g, (_, file) => `src="${resource(file)}"`);
    return `${head}\n<body class="page-${area}">
<a class="skip" href="#inicio">Ir al contenido</a>
${header}
<main id="inicio">
${images}
${contact}
</main>
${footer}
<div id="ma-chat" hidden>
  <section class="ma-chat-panel" id="ma-chat-panel" aria-labelledby="ma-chat-title" hidden>
    <div class="ma-chat-header">
      <h2 id="ma-chat-title">Asistente MAELSTROM</h2>
      <button type="button" class="ma-chat-close" aria-label="Cerrar chat">×</button>
    </div>
    <div class="ma-chat-log" role="log" aria-label="Conversación" tabindex="0">
      <p class="ma-chat-message ma-chat-assistant"><strong>Asistente</strong>Hola. ¿En qué podemos ayudarte?</p>
    </div>
    <form action="${forGithub ? publicSite : ""}/api/chat" method="post">
      <label class="sr-only" for="ma-chat-question">Tu pregunta</label>
      <input id="ma-chat-question" name="question" maxlength="500" required placeholder="Escribe tu pregunta">
      <button type="submit" class="ma-chat-send">Enviar</button>
      <label class="ma-chat-age"><input type="checkbox" name="adult" required> Tengo 18 años o más y estoy en Chile</label>
    </form>
    <p class="ma-chat-notice">No ingreses datos personales ni confidenciales. <a href="https://ai.google.dev/gemini-api/terms">Uso de datos de Google</a>. <a href="mailto:contacto@mstm.cl">Contactar al equipo</a></p>
  </section>
  <button type="button" class="ma-chat-toggle" aria-expanded="false" aria-controls="ma-chat-panel">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 11a8 8 0 0 1-8 8H5l1.5-3A8 8 0 1 1 20 11Z"/></svg>
    Chat
  </button>
</div>
${shell[2]}`;
  }

  function renderContact(area) {
    const specialty = `<input type="hidden" name="especialidad" value="${area}">`;
    let contact = gas[2].replace('<div class="fields">', '<div class="fields">' + specialty);
    if (area === "hidraulica") contact = contact.replace("<option>Corrección de observaciones</option><option>Tramitación SEC</option>", "");
    if (forGithub) {
      contact = contact.replace('action="/api/solicitudes"',
        `action="${publicSite}/api/solicitudes" data-secure-page="${publicSite}/${area}/"`);
    }
    return contact;
  }
}
