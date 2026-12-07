import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { BRAND, STUDIO } from "./personas";
import type { Persona } from "./types";

const client = new Anthropic(); // lee ANTHROPIC_API_KEY

function planSchema(personas: Persona[]) {
  const lookIds = personas.flatMap((p) => p.looks.map((l) => l.id)) as [string, ...string[]];
  const personaIds = personas.map((p) => p.id) as [string, ...string[]];
  return z.object({
    posts: z.array(
      z.object({
        day_offset: z.number().int().describe("0 = primer día, 6 = último"),
        time: z.string().describe("Hora de publicación en Madrid, formato HH:MM"),
        persona_id: z.enum(personaIds),
        scene_id: z.enum(lookIds).describe("Un look de la persona elegida"),
        title: z.string().describe("Título interno corto del reel"),
        hook: z.string().describe("La primera frase, la que se oye en los 3 primeros segundos"),
        script: z.string().describe("Guion completo que dice la presentadora o el presentador, empezando por el gancho"),
        caption: z.string().describe("Texto del post de Instagram con 3-5 hashtags al final"),
      }),
    ),
  });
}

function systemPrompt(personas: Persona[]) {
  return `Eres la guionista de ${STUDIO}, el perfil de Instagram de ${BRAND}, una agencia de IA.
En el perfil hablan presentadoras y presentadores creados con IA (clones), y lo dicen abiertamente.
El perfil enseña a crear contenido y crecer en redes usando IA, sin vender nada.

Clones disponibles (escribe cada guion con la voz y personalidad del clon que elijas):
${personas
  .map((p) => `## ${p.name} (persona_id: ${p.id})\n${p.description}\nLooks (scene_id):\n${p.looks.map((l) => `- ${l.id}: ${l.name}`).join("\n")}`)
  .join("\n\n")}

Reglas de cada guion:
- Lo lee el clon mirando a cámara, sin cortes ni edición. Entre 35 y 55 palabras (13-20 segundos).
- La primera frase es el gancho: concreta, sorprendente o que señale un problema del espectador.
- Una sola idea por vídeo y un cierre que invite a comentar, guardar o seguir.
- Sin emojis, sin hashtags ni acotaciones dentro del guion: solo lo que se dice en voz alta.
- Nunca nombres a ninguna persona real ni digas quién ha creado al clon. Puede decir que es un clon de IA de ${BRAND}.
- El scene_id tiene que ser un look del mismo clon (persona_id).

Reglas del texto del post: 2-4 líneas cortas, puede llevar 1-2 emojis, termina con 3-5 hashtags en español.
Horas: entre semana por la tarde (19:00-20:30), fin de semana a mediodía (12:00-13:30).
No repitas el mismo look dos días seguidos.${personas.length > 1 ? " Reparte los días entre los clones." : ""}`;
}

export async function generateWeek(opts: {
  personas: Persona[];
  days: number;
  notes?: string;
  previousTitles: string[];
}) {
  const res = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    output_config: { effort: "medium", format: betaZodOutputFormat(planSchema(opts.personas)) },
    // Si el modelo rechaza la petición, la API la reintenta con otro modelo
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: systemPrompt(opts.personas),
    messages: [
      {
        role: "user",
        content: `Prepara ${opts.days} reels, uno por día (day_offset de 0 a ${opts.days - 1}).
${opts.notes ? `Indicaciones para esta semana: ${opts.notes}\n` : ""}
Temas ya publicados, no los repitas:
${opts.previousTitles.length ? opts.previousTitles.map((t) => `- ${t}`).join("\n") : "(ninguno)"}`,
      },
    ],
  });

  if (res.stop_reason === "refusal") throw new Error("Claude no ha podido generar esta semana. Cambia las indicaciones y prueba otra vez.");
  if (res.stop_reason === "max_tokens") throw new Error("La respuesta se ha cortado. Prueba con menos días.");
  if (!res.parsed_output) throw new Error("Claude no ha devuelto un plan válido.");
  return res.parsed_output;
}
