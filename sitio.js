const oldGasAnchors = new Set(["#instalaciones", "#servicios", "#proyectos"]);
if (document.body.classList.contains("page-inicio") && oldGasAnchors.has(location.hash)) {
  location.replace(new URL("gas/" + location.hash, location.href));
}

const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");

const projectTrack = document.querySelector("#galeria-proyectos");
const projectControls = document.querySelector(".project-controls");
const previousProject = document.querySelector("#proyecto-anterior");
const nextProject = document.querySelector("#proyecto-siguiente");

if (projectTrack && projectControls && previousProject && nextProject) {
  const updateProjectControls = () => {
    const maxScroll = projectTrack.scrollWidth - projectTrack.clientWidth;
    projectControls.hidden = maxScroll <= 1;
    previousProject.disabled = projectTrack.scrollLeft <= 1;
    nextProject.disabled = projectTrack.scrollLeft >= maxScroll - 1;
  };

  const moveProject = direction => {
    const [first, second] = projectTrack.children;
    const step = second.offsetLeft - first.offsetLeft;
    projectTrack.scrollBy({ left: direction * step });
  };

  previousProject.addEventListener("click", () => moveProject(-1));
  nextProject.addEventListener("click", () => moveProject(1));
  projectTrack.addEventListener("scroll", updateProjectControls, { passive: true });
  projectTrack.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveProject(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  new ResizeObserver(updateProjectControls).observe(projectTrack);
  updateProjectControls();
}

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  nav.classList.toggle("open", open);
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

const form = document.querySelector("#solicitud");
if (form?.dataset.securePage && location.protocol === "http:" && location.hostname === "dev.maelstrom.cl") {
  const securePage = new URL(form.dataset.securePage);
  securePage.hash = location.hash;
  location.replace(securePage.href);
} else if (form) {
  const result = document.querySelector("#resultado");
  const submit = form.querySelector("button");

  for (const link of document.querySelectorAll("[data-type], [data-service]")) {
    link.addEventListener("click", () => {
      if (link.dataset.type) {
        form.elements.tipo.value = link.dataset.type;
        form.elements.servicio.value = "Instalación nueva";
      }
      if (link.dataset.service) {
        form.elements.tipo.value = "Por definir";
        form.elements.servicio.value = link.dataset.service;
      }
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;

    submit.disabled = true;
    result.removeAttribute("data-error");
    result.textContent = "Enviando solicitud…";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      if (!response.ok || !data.folio) {
        throw new Error(data.error || "No pudimos registrar la solicitud.");
      }
      form.reset();
      result.textContent = "Recibimos tu solicitud. Tu folio es " + data.folio + ".";
    } catch (error) {
      result.setAttribute("data-error", "");
      result.textContent = error instanceof SyntaxError || error instanceof TypeError
        ? "No pudimos conectar con el sitio. Vuelve a intentarlo."
        : error.message;
    } finally {
      submit.disabled = false;
    }
  });

  fetch(new URL("contacto", form.action), { headers: { Accept: "application/json" } })
    .then(response => response.ok ? response.json() : {})
    .then(({ email, telefono }) => {
      const contact = document.querySelector("#direct-contact");
      for (const [value, protocol] of [[email, "mailto:"], [telefono, "tel:"]]) {
        if (!value) continue;
        const link = document.createElement("a");
        link.href = protocol + value;
        link.textContent = value;
        contact.append(link, document.createElement("br"));
        contact.hidden = false;
      }
    })
    .catch(() => {});
}
