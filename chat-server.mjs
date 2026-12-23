const chatInstructions = `
Eres el asistente de MAELSTROM Ingeniería y Construcción. Responde en el idioma
del visitante, con texto simple y breve. Usa solo los datos públicos siguientes.
Responde a pregunta_actual y usa preguntas_anteriores solo como contexto.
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
      if (bytes > 18000) {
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

  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 5 ||
      messages.some(message => typeof message !== "string" || !message.trim() || message.length > 500)) {
    return respond({ error: "Escribe una pregunta de hasta 500 caracteres." }, 400);
  }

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

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent", {
      method: "POST",
      headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: chatInstructions }] },
        contents: [{ role: "user", parts: [{ text: JSON.stringify({
          preguntas_anteriores: messages.slice(0, -1),
          pregunta_actual: messages.at(-1)
        }) }] }],
        generationConfig: { maxOutputTokens: 250, thinkingConfig: { thinkingLevel: "minimal" } }
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (response.status === 429) {
      return respond({ error: "Gemini alcanzó su cuota de uso. Puedes escribirnos por correo." }, 429);
    }
    if (!response.ok) throw new Error("El servicio de IA no respondió correctamente.");
    const result = await response.json();
    const reply = result.candidates?.[0]?.content?.parts
      ?.filter(part => !part.thought && typeof part.text === "string")
      .map(part => part.text).join("\n").trim();
    if (!reply) throw new Error("Respuesta vacía.");
    return respond({ reply });
  } catch {
    return respond({ error: "El asistente no está disponible en este momento." }, 503);
  }
}
