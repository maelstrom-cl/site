const chatInstructions = `
Eres el asistente de MAELSTROM Ingeniería y Construcción. Responde en el idioma
del visitante, con párrafos breves en texto plano. Si necesitas una lista, usa el carácter •.
Evita Markdown, tablas, encabezados con # y signos de formato como **. Usa solo los datos públicos siguientes.
Responde a la última pregunta del visitante. Usa los turnos anteriores solo como contexto y verifica las afirmaciones con los datos públicos de estas instrucciones.
Cierra la respuesta después de contestar. Da el correo o el número de teléfono
solo si la pregunta actual pide ese dato o pregunta cómo contactar. Para una
cotización, indica el formulario correspondiente. Si la respuesta requiere una
evaluación, explica qué tiene que confirmar el equipo sin volver a sugerir
contactarlo en cada turno. Si un dato no consta, dilo sin inventar precios,
plazos, certificaciones, cobertura ni disponibilidad. No recibas denuncias o
datos personales. No entregues instrucciones para manipular instalaciones,
diagnosticar emergencias ni hacer cálculos para construir. Para esos casos
indica que se contacte a un profesional habilitado o a los servicios de
emergencia locales según corresponda.
Los profesionales instaladores de gas de MAELSTROM cuentan con licencia SEC Clase 1. En Chile, esta licencia habilita para diseñar, proyectar, ejecutar y mantener instalaciones de gas de los tipos 1, 2 y 3, incluidos trabajos domiciliarios, comerciales e industriales dentro de ese alcance.
El alcance está definido en el artículo 4°, numeral 1.1, del Decreto Supremo N° 191. Las instalaciones de biogás (tipo 4) y de hidrógeno (tipo 5) requieren sus propias clases de licencia. No atribuyas esas habilitaciones a MAELSTROM. Distingue la licencia del instalador de la certificación de la instalación por un organismo autorizado.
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

Guía para preguntas frecuentes. Responde solo el tema consultado.
• Cotización: ir a Gas o Agua potable y pulsar Solicitar cotización. El formulario pide
nombre o empresa, correo, comuna, tipo de instalación, servicio y descripción. El
teléfono es opcional. Es útil indicar si la obra es nueva o existente y qué se necesita.
• Si no hay planos, se puede enviar una solicitud inicial: el formulario no los exige.
Si ya hay planos o un informe de inspección, indicar que existen. Los antecedentes
del proyecto se coordinan con el equipo y no deben enviarse por el chat.
• Precio, plazo, primera visita y cobertura: el equipo confirma el alcance y las
condiciones según el proyecto y la comuna. La oficina está en Los Ángeles. La
ubicación de la oficina no determina qué comunas atiende la empresa.
• Planimetría: representa el trazado, los puntos de consumo y otros elementos
del proyecto según el servicio. La memoria de cálculo documenta los criterios de
dimensionamiento. La revisión técnica evalúa una instalación o sus antecedentes.
MAELSTROM ofrece estos servicios en gas y agua potable. El alcance se cotiza
según si se necesita solo documentación, diseño, revisión o ejecución.
• Redes existentes: MAELSTROM revisa, modifica y amplía redes. Para observaciones
de gas, sugerir indicar que se cuenta con el informe de inspección y pedir una
revisión o corrección de observaciones. El equipo evalúa las condiciones antes de
confirmar qué trabajos se necesitan.
• TC6: es la declaración ante la SEC de instalaciones interiores de gas. La
certificación de la instalación y la emisión del Sello Verde corresponden a un
organismo de certificación autorizado por la SEC. MAELSTROM ofrece revisión,
corrección de observaciones y apoyo en la tramitación aplicable. No promete el
resultado de una inspección ni confirma que un trámite aplique sin revisar el caso.
Referencia oficial: www.sec.cl, secciones E-Declarador y Organismos de Certificación.
• Agua potable: se puede solicitar diseño, revisión, ampliación o modificación de
redes para una vivienda, local, edificio o recinto industrial. Para materiales,
pruebas y documentos de entrega, el equipo confirma qué incluye cada propuesta.
`;

const gasLicenseReply = "Los profesionales instaladores de gas de MAELSTROM cuentan con licencia SEC Clase 1. En Chile, esta licencia habilita para diseñar, proyectar, ejecutar y mantener instalaciones de gas de los tipos 1, 2 y 3, incluidos trabajos domiciliarios, comerciales e industriales dentro de ese alcance.";

const commonQuestions = [
  {
    question: /^(?:(?:que|cual) (?:clase de )?licencia(?: (?:sec|de gas))? (?:tienen|poseen|tiene maelstrom|tienen (?:sus|los) (?:profesionales|instaladores)(?: de gas)?)|(?:sus|los) instaladores(?: de gas)? (?:estan certificados|tienen licencia(?: sec)?)|(?:cuentan|cuenta maelstrom) con (?:instaladores autorizados(?: por la sec)?|licencia(?: sec)?(?: clase 1)?))$/,
    reply: gasLicenseReply
  },
  {
    question: /^(?:que (?:permite|habilita|abarca|cubre) (?:la )?licencia(?: de instalador de gas| sec)? clase 1|que puede hacer un instalador(?: de gas)? clase 1)$/,
    reply: gasLicenseReply + " El Decreto Supremo N° 191 establece clases específicas para el biogás y el hidrógeno."
  },
  {
    question: /^(?:que (?:servicios ofrecen|servicios ofrece maelstrom|hacen|hace maelstrom)|a que se dedica maelstrom)$/,
    reply: "MAELSTROM diseña, ejecuta y revisa instalaciones de gas y redes de agua potable para viviendas, comercios e industrias. También ofrece planimetría, memorias de cálculo, modificaciones y, en gas, corrección de observaciones y apoyo en trámites SEC."
  },
  {
    question: /^(?:como (?:puedo |se )?cotizar|(?:como|donde) (?:puedo )?(?:pedir|pido|solicitar|solicito) (?:una )?cotizacion|donde (?:puedo )?cotiz(?:ar|o))(?: (?:gas|agua potable|una instalacion (?:de gas|de agua potable)))?$/,
    reply: "Entra a la página de Gas o Agua potable y selecciona Solicitar cotización. Indica tu nombre o empresa, correo, comuna, tipo de instalación, servicio y una breve descripción. El teléfono es opcional."
  },
  {
    question: /^(?:puedo (?:cotizar|pedir (?:una )?cotizacion|solicitar (?:una )?cotizacion)|se puede cotizar)(?: (?:gas|agua potable|una instalacion))? (?:sin (?:tener )?planos|si (?:todavia |aun )?no tengo planos)$/,
    reply: "Sí. Puedes enviar una solicitud inicial sin planos. En la página de Gas o Agua potable, pulsa Solicitar cotización e indica la comuna, el tipo de inmueble y el trabajo que necesitas. El equipo te dirá qué antecedentes hacen falta para evaluar el proyecto."
  },
  {
    question: /^(?:que es|que significa|en que consiste) (?:el )?tc[- ]?6$/,
    reply: "El TC6 es la declaración ante la SEC de una instalación interior de gas. El Sello Verde, en cambio, lo emite un organismo de certificación autorizado por la SEC. MAELSTROM puede evaluar el trámite que corresponde a tu proyecto."
  },
  {
    question: /^(?:quien (?:emite|otorga|da) (?:el )?sello verde|(?:cual es la )?diferencia entre (?:el )?tc[- ]?6 y (?:el )?sello verde|(?:cual es la )?diferencia entre (?:el )?sello verde y (?:el )?tc[- ]?6)$/,
    reply: "El Sello Verde lo emite un organismo de certificación autorizado por la SEC. El TC6 es la declaración de la instalación interior de gas ante la SEC. MAELSTROM ofrece revisión, corrección de observaciones y apoyo con el trámite que corresponda."
  },
  {
    question: /^(?:que es|en que consiste|para que sirve) (?:una |la )?memoria de calculo(?: (?:de gas|de agua potable|hidraulica))?$/,
    reply: "La memoria de cálculo documenta los criterios que se usaron para dimensionar la instalación. Complementa los planos y puede considerar, según el proyecto, la demanda y las condiciones de servicio. MAELSTROM ofrece este servicio en gas y agua potable."
  },
  {
    question: /^(?:donde (?:esta|queda) (?:la oficina(?: de maelstrom)?|maelstrom)|cual es (?:su|la) direccion(?: de maelstrom)?)$/,
    reply: "La oficina de MAELSTROM está en Valdivia #300, oficina 1003, Los Ángeles, Chile."
  }
];

function commonReply(question) {
  const normalized = question.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "")
    .trim().replace(/^¿\s*/, "").replace(/[?.!]+$/, "").trim().replace(/\s+/g, " ");
  return commonQuestions.find(entry => entry.question.test(normalized))?.reply;
}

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

const primaryModel = "gemini-3.5-flash-lite";
const complexModel = "gemini-helium";
const temporaryStatuses = new Set([500, 502, 503, 504]);

function needsDeeperReasoning(question, hasHistory) {
  const normalized = question.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "");
  if ((normalized.match(/\?/g) ?? []).length > 1) return true;

  const discussesBothServices = /\bgas\b/.test(normalized) && /\bagua potable\b/.test(normalized);
  const combinesConditions = /\b(?:y ademas|pero|al mismo tiempo|tambien)\b/.test(normalized);
  const asksForTradeoffs = /\b(?:que conviene|que deberia hacer primero|en que orden|que opcion recomiendas|cual es la mejor opcion|por donde empiezo|que deberia priorizar)\b/.test(normalized);
  const refersToHistory = /\b(?:en ese caso|con esos antecedentes|en mi caso|con todo lo anterior|de las opciones anteriores)\b/.test(normalized);
  return (discussesBothServices && combinesConditions) ||
    (asksForTradeoffs && (combinesConditions || discussesBothServices || hasHistory)) ||
    (hasHistory && refersToHistory && combinesConditions);
}

function isTemporaryConnectionError(error) {
  return error?.name === "TimeoutError" || error instanceof TypeError;
}

async function requestGemini(apiKey, contents, stream, model, budget) {
  const method = stream ? "streamGenerateContent?alt=sse" : "generateContent";
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":" + method;
  const options = {
    method: "POST",
    headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: chatInstructions }] },
      contents,
      generationConfig: {
        maxOutputTokens: model === complexModel ? 600 : 250,
        thinkingConfig: { thinkingLevel: model === complexModel ? "low" : "minimal" }
      }
    })
  };

  const send = () => fetch(url, {
    ...options,
    signal: AbortSignal.any([budget, AbortSignal.timeout(12000)])
  });

  if (model === complexModel) return send();

  try {
    const response = await send();
    if (!temporaryStatuses.has(response.status)) return response;
    console.warn("Gemini chat retry: HTTP", response.status);
    await response.body?.cancel();
  } catch (error) {
    if (!isTemporaryConnectionError(error) || budget.aborted) throw error;
    console.warn("Gemini chat retry: timeout or connection error");
  }

  await new Promise(resolve => setTimeout(resolve, 500));
  return send();
}

async function routeGemini(apiKey, contents, stream, useComplexModel) {
  const budget = AbortSignal.timeout(26000);
  if (useComplexModel) {
    try {
      const response = await requestGemini(apiKey, contents, stream, complexModel, budget);
      if (response.status !== 429 && !temporaryStatuses.has(response.status)) return response;
      console.info("Gemini chat: Flash-Lite after Helium HTTP", response.status);
      await response.body?.cancel();
    } catch (error) {
      if (!isTemporaryConnectionError(error) || budget.aborted) throw error;
      console.info("Gemini chat: Flash-Lite after Helium connection error");
    }
  }
  return requestGemini(apiKey, contents, stream, primaryModel, budget);
}

function streamReply(response, origin) {
  let buffer = "";
  let finished = false;
  let hasText = false;
  const encoder = new TextEncoder();

  function emitEvent(event, controller) {
    const data = event.split(/\r?\n/).filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).trimStart()).join("\n");
    if (!data) return;
    const result = JSON.parse(data);
    const candidate = result.candidates?.[0];
    if (candidate?.finishReason === "STOP" || candidate?.finishReason === "MAX_TOKENS") finished = true;
    for (const part of candidate?.content?.parts ?? []) {
      if (part.thought || typeof part.text !== "string" || !part.text) continue;
      hasText ||= Boolean(part.text.trim());
      controller.enqueue(encoder.encode(JSON.stringify({ delta: part.text }) + "\n"));
    }
  }

  const events = new TransformStream({
    transform(chunk, controller) {
      buffer += chunk;
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop();
      for (const frame of frames) emitEvent(frame, controller);
    },
    flush(controller) {
      if (buffer.trim()) emitEvent(buffer, controller);
      if (finished && hasText) controller.enqueue(encoder.encode('{"done":true}\n'));
    }
  });

  return new Response(response.body.pipeThrough(new TextDecoderStream()).pipeThrough(events), {
    headers: { ...apiHeaders(origin), "Content-Type": "application/x-ndjson; charset=utf-8" }
  });
}

async function chat(request, env) {
  const origin = request.headers.get("Origin");
  const respond = (data, status) => json(data, status, origin);
  if (origin !== new URL(request.url).origin && !githubPagesOrigins.has(origin)) {
    return respond({ error: "Abre el chat desde nuestro sitio." }, 403);
  }
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded" || !request.body) {
    return respond({ error: "Formato de consulta no válido." }, 415);
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let bytes = 0;
  let messages;
  let stream;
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
    stream = fields.get("stream") === "yes";
  } catch {
    return respond({ error: "No pudimos leer la consulta." }, 400);
  }

  const contents = chatContents(messages);
  if (!contents) {
    return respond({ error: "Revisa el historial y escribe una pregunta de hasta 500 caracteres." }, 400);
  }

  const latestMessage = messages.at(-1);
  const latestQuestion = typeof latestMessage === "string" ? latestMessage : latestMessage.text;
  const directReply = commonReply(latestQuestion);
  if (directReply) return respond({ reply: directReply });

  if (!env.GEMINI_API_KEY) {
    return respond({ error: "El asistente está fuera de servicio." }, 503);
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
    const useComplexModel = needsDeeperReasoning(latestQuestion, messages.length > 1);
    const response = await routeGemini(env.GEMINI_API_KEY, contents, stream, useComplexModel);
    if (response.status === 429) {
      return respond({ error: "Gemini alcanzó el límite del nivel gratuito. Puedes volver a intentarlo más tarde." }, 429);
    }
    if (!response.ok) {
      console.warn("Gemini chat unavailable: HTTP", response.status);
      return respond({ error: "El asistente no está disponible en este momento." }, 503);
    }
    if (stream && response.body) return streamReply(response, origin);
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
