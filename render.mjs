import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const publicSite = "https://maelstrom-ingenieria-gas.handresh.chatgpt.site";
export const publicAssets = [
  "estilos.css", "marca-ui.css", "sitio.js", "maelstrom-ingenieria.svg",
  "maelstrom-remolino.png", "portada.jpg", "domiciliaria.jpg", "comercial.jpg", "industrial.jpg", "nosotros.jpg",
  "portada-general.jpg", "portada-agua.jpg", "agua-domicilio.jpg", "agua-comercial.jpg", "agua-industrial.jpg"
];

const descriptions = {
  inicio: "Instalaciones de gas y agua potable para viviendas, comercios e industrias.",
  gas: "Diseño, ejecución y normalización de instalaciones de gas. Ingeniería y tramitación SEC.",
  hidraulica: "Diseño, ejecución y revisión de redes de agua potable para viviendas, comercios e industrias."
};
const titles = {
  inicio: "MAELSTROM Ingeniería | Gas y agua potable",
  gas: "Instalaciones de gas | MAELSTROM Ingeniería",
  hidraulica: "Instalaciones de agua potable | MAELSTROM Ingeniería"
};

export async function renderPages({ forGithub = false } = {}) {
  const [base, home, water] = await Promise.all(["index.html", "home.html", "agua.html"].map(file => readFile(file, "utf8")));
  const shell = base.match(/([\s\S]*?<\/head>)[\s\S]*?(<svg class="sprite"[\s\S]*)$/);
  const gas = base.match(/<main id="inicio">([\s\S]*?)(<section id="contacto"[\s\S]*?)<\/main>/);
  assert.ok(shell && gas, "La plantilla principal no tiene las regiones esperadas.");
  return new Map([
    ["index.html", page("inicio", home)],
    ["gas/index.html", page("gas", gas[1].trim())],
    ["hidraulica/index.html", page("hidraulica", water)]
  ]);

  function page(area, content) {
    const prefix = area === "inicio" ? "" : "../";
    const homeHref = prefix || "./";
    const resource = name => prefix + name;
    const nav = (key, label, href) => `<a href="${href}"${area === key ? ' aria-current="page"' : ""}>${label}</a>`;
    const logo = `<img src="${resource("maelstrom-ingenieria.svg")}" width="296" height="51" alt="MAELSTROM Ingeniería y Construcción">`;
    const header = `<header class="header"><div class="wrap nav-wrap">
  <a class="brand" href="${homeHref}" aria-label="MAELSTROM Ingeniería, inicio">${logo}</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">☰</button>
  <nav id="nav" aria-label="Principal">
    ${nav("inicio", "Inicio", homeHref)}
    ${nav("gas", "Gas", resource("gas/"))}
    ${nav("hidraulica", "Agua potable", resource("hidraulica/"))}
    <a class="button primary nav-cta" href="#contacto">Solicitar cotización</a>
  </nav>
</div></header>`;
    const footer = `<footer class="dark"><div class="wrap footer">
  <a class="brand footer-brand" href="${homeHref}" aria-label="MAELSTROM Ingeniería, inicio">${logo}</a>
  <nav aria-label="Enlaces del sitio"><a href="${resource("gas/")}">Gas</a><a href="${resource("hidraulica/")}">Agua potable</a><a href="#contacto">Contacto</a></nav>
</div></footer>`;
    const head = shell[1]
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${descriptions[area]}">`)
      .replace(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#eef4fa">')
      .replace(/<title>.*?<\/title>/, `<title>${titles[area]}</title>`)
      .replace(/href="maelstrom-remolino.png" type="image\/png"/, `href="${resource("maelstrom-remolino.png")}" type="image/png"`)
      .replace(/<link rel="stylesheet"[^>]*>/, `<link rel="stylesheet" href="${resource("estilos.css")}?v=ingenieria"><link rel="stylesheet" href="${resource("marca-ui.css")}?v=contraste-portada">`)
      .replace(/src="sitio.js[^"]*"/, `src="${resource("sitio.js")}?v=ingenieria"`);
    const specialty = area === "inicio"
      ? '<label>Especialidad *<select name="especialidad" required><option value="">Selecciona un área</option><option value="gas">Gas</option><option value="hidraulica">Agua potable</option></select></label>'
      : `<input type="hidden" name="especialidad" value="${area}">`;
    let contact = gas[2].replace('<div class="fields">', '<div class="fields">' + specialty);
    if (area !== "gas") contact = contact.replace('<option>Tramitación SEC</option><option>Corrección de observaciones</option>', "")
      .replace('<option>Corrección de observaciones</option><option>Tramitación SEC</option>', "");
    if (forGithub) contact = contact.replace('action="/api/solicitudes"', `action="${publicSite}/api/solicitudes"`);
    const images = content.replace(/src="([\w-]+\.jpg)"/g, (_, file) => `src="${resource(file)}"`);
    return `${head}\n<body class="page-${area}">
<a class="skip" href="#inicio">Ir al contenido</a>
${header}
<main id="inicio">
${images}
${contact}
</main>
${footer}
${shell[2]}`;
  }
}
