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

async function readStream(response, onDelta) {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let reply = "";
  let complete = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        if (!line) continue;
        const event = JSON.parse(line);
        if (event.delta) {
          reply += event.delta;
          onDelta(reply);
        }
        if (event.done) complete = true;
      }
    }
  } finally {
    reader.releaseLock();
  }
  if (!complete || !reply.trim()) throw new Error("Respuesta incompleta");
  return reply;
}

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
      body: new URLSearchParams({ messages: JSON.stringify(messages), adult, country: adult ? "CL" : "", stream: "yes" }),
      signal: AbortSignal.timeout(30000)
    });
    let reply;
    if (response.ok && response.headers.get("Content-Type")?.startsWith("application/x-ndjson")) {
      reply = await readStream(response, text => {
        pending.lastChild.nodeValue = text;
        log.scrollTop = log.scrollHeight;
      });
    } else {
      const data = await response.json();
      if (!response.ok || !data.reply) {
        pending.lastChild.nodeValue = data.error || "Puedes escribirnos a contacto@mstm.cl.";
        return;
      }
      reply = data.reply;
      pending.lastChild.nodeValue = reply;
    }
    history = [...messages, { role: "model", text: reply.slice(0, maxReplyContextLength) }]
      .slice(-maxPreviousMessages);
  } catch {
    if (pending.lastChild.nodeValue === "Preparando respuesta…") {
      pending.lastChild.nodeValue = "No se pudo conectar. Puedes escribirnos a contacto@mstm.cl.";
    } else {
      pending.lastChild.nodeValue += "\nLa respuesta se interrumpió. Puedes volver a intentar.";
    }
  } finally {
    send.disabled = false;
  }
});
widget.hidden = false;
