const chatInstructions = `
Eres el asistente de MAELSTROM Ingeniería y Construcción. Responde en el idioma
del visitante, con texto simple y breve. Usa solo los datos públicos siguientes.
Responde a la última pregunta del visitante. Usa los turnos anteriores solo como contexto y verifica las afirmaciones con los datos públicos de estas instrucciones.
Si un dato no consta, indícalo y deriva al contacto. No inventes precios, plazos,
certificaciones, zonas de cobertura ni disponibilidad. No recibas denuncias o
datos personales. No entregues instrucciones para manipular instalaciones,
diagnosticar emergencias ni hacer cálculos para construir. Para esos casos
indica que se contacte a un profesional habilitado o a los servicios de
emergencia locales según corresponda.
MAELSTROM diseña y ejecuta instalaciones de gas y redes de agua potable para
viviendas, comercios e industrias. En gas ofrece instalaciones nuevas,
normalización, planimetría, revisión técnica, modificaciones, memorias de cálculo,
corrección de observaciones y tramitación SEC según el proyecto y la habilitación
aplicable. En agua potable ofrece instalaciones nuevas, ampliaciones,
modificaciones, revisión, planimetría y memorias de cálculo.
Los formularios de cotización están en las páginas de Gas y Agua potable. El
portafolio muestra ejemplos de prueba con imágenes referenciales.
Contacto: contacto@mstm.cl, +56 43 263 8191. Dirección: Valdivia #300,
oficina 1003, Los Ángeles, Chile. El sitio tiene una página de Integridad con
el programa y el canal de denuncias: denuncias@maelstrom.cl.
`;

function chatContents(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 19) return null;

  // Open tabs can still send the question-only format from the previous version.
  if (messages.length <= 5 && messages.every(message =>
    typeof message === "string" && message.trim() && message.length <= 500
  )) {
    const text = messages.length === 1 ? messages[0] : [
      "Preguntas anteriores:", ...messages.slice(0, -1), "Pregunta actual:", messages.at(-1)
    ].join("\n");
    return [{ role: "user", parts: [{ text }] }];
  }

  if (messages.length % 2 === 0) return null;
  const valid = messages.every((message, index) => {
    const role = index % 2 === 0 ? "user" : "model";
    const limit = role === "user" ? 500 : 2000;
    return message?.role === role && typeof message.text === "string" &&
      message.text.trim() && message.text.length <= limit;
  });
  if (!valid) return null;
  return messages.map(({ role, text }) => ({ role, parts: [{ text }] }));
}

async function requestGemini(apiKey, contents) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent";
  const options = {
    method: "POST",
    headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: chatInstructions }] },
      contents,
      generationConfig: { maxOutputTokens: 250, thinkingConfig: { thinkingLevel: "minimal" } }
    })
  };

  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
    if (![500, 502, 503, 504].includes(response.status)) return response;
    console.warn("Gemini chat retry: HTTP", response.status);
    await response.body?.cancel();
  } catch (error) {
    if (error?.name !== "TimeoutError" && !(error instanceof TypeError)) throw error;
    console.warn("Gemini chat retry: timeout or connection error");
  }

  await new Promise(resolve => setTimeout(resolve, 500));
  return fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
}

async function chat(request, env) {
  const origin = request.headers.get("Origin");
  const respond = (data, status) => json(data, status, origin);
  if (origin !== new URL(request.url).origin && origin !== githubPagesOrigin) {
    return respond({ error: "Abre el chat desde nuestro sitio." }, 403);
  }
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded" || !request.body) {
    return respond({ error: "Formato de consulta no válido." }, 415);
  }
  if (!env.GEMINI_API_KEY) {
    return respond({ error: "El asistente está fuera de servicio." }, 503);
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let bytes = 0;
  let messages;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 220000) {
        await reader.cancel();
        return respond({ error: "La consulta es demasiado extensa." }, 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const fields = new URLSearchParams(body + decoder.decode());
    if (fields.get("adult") !== "yes" || fields.get("country") !== "CL") {
      return respond({ error: "Confirma que tienes 18 años o más y te encuentras en Chile." }, 400);
    }
    const visitorCountry = request.headers.get("CF-IPCountry");
    if (visitorCountry && !["CL", "XX", "T1"].includes(visitorCountry)) {
      return respond({ error: "El chat de IA está disponible en Chile." }, 403);
    }
    messages = JSON.parse(fields.get("messages"));
  } catch {
    return respond({ error: "No pudimos leer la consulta." }, 400);
  }

  const contents = chatContents(messages);
  if (!contents) {
    return respond({ error: "Revisa el historial y escribe una pregunta de hasta 500 caracteres." }, 400);
  }

  let phase = "quota";
  try {
    const day = new Date().toISOString().slice(0, 10);
    const reservation = await env.DB.prepare(
      "INSERT INTO chat_usage (id, day, requests) VALUES (1, ?, 1) " +
      "ON CONFLICT(id) DO UPDATE SET day = excluded.day, " +
      "requests = CASE WHEN chat_usage.day = excluded.day THEN chat_usage.requests + 1 ELSE 1 END " +
      "WHERE chat_usage.day < excluded.day OR (chat_usage.day = excluded.day AND chat_usage.requests < 100)"
    ).bind(day).run();
    if ((reservation.meta?.changes ?? reservation.changes) !== 1) {
      return respond({ error: "El chat alcanzó su límite diario. Puedes escribirnos por correo." }, 429);
    }

    phase = "gemini";
    const response = await requestGemini(env.GEMINI_API_KEY, contents);
    if (response.status === 429) {
      return respond({ error: "Gemini alcanzó su cuota de uso. Puedes escribirnos por correo." }, 429);
    }
    if (!response.ok) {
      console.warn("Gemini chat unavailable: HTTP", response.status);
      return respond({ error: "El asistente no está disponible en este momento." }, 503);
    }
    const result = await response.json();
    const reply = result.candidates?.[0]?.content?.parts
      ?.filter(part => !part.thought && typeof part.text === "string")
      .map(part => part.text).join("\n").trim();
    if (!reply) throw new Error("Respuesta vacía.");
    return respond({ reply });
  } catch (error) {
    console.warn("Chat unavailable:", phase, error?.name === "TimeoutError" ? "timeout" : "request failed");
    return respond({ error: "El asistente no está disponible en este momento." }, 503);
  }
}
