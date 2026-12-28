const widget = document.querySelector("#ma-chat");
const toggle = widget.querySelector(".ma-chat-toggle");
const panel = widget.querySelector(".ma-chat-panel");
const form = panel.querySelector("form");
const field = form.elements.question;
const send = form.querySelector("button");
const log = panel.querySelector(".ma-chat-log");
const maxPreviousMessages = 18;
const maxReplyContextLength = 2000;
let history = [];

function setOpen(open) {
  panel.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  (open ? field : toggle).focus();
}

function addMessage(label, content) {
  const entry = document.createElement("p");
  const name = document.createElement("strong");
  name.textContent = label;
  entry.append(name, document.createTextNode(content));
  log.append(entry);
  log.scrollTop = log.scrollHeight;
  return entry;
}

toggle.addEventListener("click", () => setOpen(panel.hidden));
panel.querySelector(".ma-chat-close").addEventListener("click", () => setOpen(false));
widget.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.hidden) setOpen(false);
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = field.value.trim();
  const adult = form.elements.adult.checked ? "yes" : "";
  if (!question || send.disabled) return;
  const messages = [...history, { role: "user", text: question }];
  addMessage("Tú", question);
  field.value = "";
  send.disabled = true;
  const pending = addMessage("Asistente", "Preparando respuesta…");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new URLSearchParams({ messages: JSON.stringify(messages), adult, country: adult ? "CL" : "" }),
      signal: AbortSignal.timeout(30000)
    });
    const data = await response.json();
    pending.remove();
    if (response.ok && data.reply) {
      history = [...messages, { role: "model", text: data.reply.slice(0, maxReplyContextLength) }]
        .slice(-maxPreviousMessages);
      addMessage("Asistente", data.reply);
    } else {
      addMessage("Asistente", data.error || "Puedes escribirnos a contacto@mstm.cl.");
    }
  } catch {
    pending.remove();
    addMessage("Asistente", "No se pudo conectar. Puedes escribirnos a contacto@mstm.cl.");
  } finally {
    send.disabled = false;
  }
});
widget.hidden = false;
