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

function addMessage(speaker, content) {
  const entry = document.createElement("p");
  entry.className = "ma-chat-message " + (speaker === "visitor" ? "ma-chat-visitor" : "ma-chat-assistant");
  const name = document.createElement("strong");
  name.textContent = speaker === "visitor" ? "Tú" : "Asistente";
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

function plainReply(text) {
  return text
    .replace(/^[ \t]{0,3}(?:`{3,}|~{3,}).*$/gm, "")
    .replace(/^[ \t]{0,3}(?:#{1,6}(?:[ \t]+|$)|>[ \t]?)/gm, "")
    .replace(/^[ \t]{0,3}[-+*][ \t]+/gm, "• ")
    .replace(/^[ \t]{0,3}(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, "")
    .replace(/\[([^\]\n]+)\]\([^\n)]*(?:\)|$)/gm, "$1")
    .replace(/\[([^\]\n]*)\]?$/gm, "$1")
    .replace(/\*{2,3}|_{2,3}|~~|`+/g, "")
    .replace(/(^|[\s(])([*_])([^\s*_][^*_\n]*)(?:\2|$)/gm, "$1$3")
    .replace(/(^|[\s(])[*_](?=$)/gm, "$1");
}

function showTypingIndicator(entry) {
  const indicator = document.createElement("span");
  indicator.className = "ma-chat-typing";
  indicator.setAttribute("role", "img");
  indicator.setAttribute("aria-label", "El asistente está escribiendo");
  for (let index = 0; index < 3; index++) {
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    indicator.append(dot);
  }
  entry.insertBefore(indicator, entry.lastChild);
  log.scrollTop = log.scrollHeight;
  return indicator;
}

function replyWriter(entry, indicator) {
  const node = entry.lastChild;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target = [];
  let shown = 0;
  let timer;
  let onDrained;

  function writeNext() {
    const remaining = target.length - shown;
    const step = reducedMotion || document.hidden
      ? remaining
      : Math.min(12, Math.max(2, Math.ceil(remaining / 25)));
    shown = Math.min(target.length, shown + step);
    const visibleText = plainReply(target.slice(0, shown).join(""));
    if (visibleText.trim() && indicator.parentNode) {
      indicator.remove();
      entry.setAttribute("aria-busy", "true");
    }
    node.nodeValue = visibleText;
    log.scrollTop = log.scrollHeight;
    if (shown === target.length) {
      clearInterval(timer);
      timer = undefined;
      onDrained?.();
      onDrained = undefined;
    }
  }

  return {
    update(text) {
      target = Array.from(text);
      if (shown >= target.length || timer !== undefined) return;
      writeNext();
      if (shown < target.length) timer = setInterval(writeNext, 28);
    },
    finish() {
      if (shown === target.length) return Promise.resolve();
      return new Promise(resolve => { onDrained = resolve; });
    }
  };
}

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
  addMessage("visitor", question);
  field.value = "";
  send.disabled = true;
  const pending = addMessage("assistant", "");
  const indicator = showTypingIndicator(pending);
  const writer = replyWriter(pending, indicator);
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new URLSearchParams({ messages: JSON.stringify(messages), adult, country: adult ? "CL" : "", stream: "yes" }),
      signal: AbortSignal.timeout(30000)
    });
    let reply;
    if (response.ok && response.headers.get("Content-Type")?.startsWith("application/x-ndjson")) {
      reply = await readStream(response, writer.update);
    } else {
      const data = await response.json();
      if (!response.ok || !data.reply) {
        pending.lastChild.nodeValue = data.error || "No pudimos obtener una respuesta. Puedes intentarlo de nuevo.";
        return;
      }
      reply = data.reply;
      writer.update(reply);
    }
    await writer.finish();
    history = [...messages, { role: "model", text: plainReply(reply).trim().slice(0, maxReplyContextLength) }]
      .slice(-maxPreviousMessages);
  } catch {
    await writer.finish();
    if (!pending.lastChild.nodeValue.trim()) {
      pending.lastChild.nodeValue = "No se pudo conectar. Puedes intentarlo de nuevo.";
    } else {
      pending.lastChild.nodeValue += "\nLa respuesta se interrumpió. Puedes volver a intentar.";
    }
  } finally {
    indicator.remove();
    pending.removeAttribute("aria-busy");
    send.disabled = false;
  }
});
widget.hidden = false;
