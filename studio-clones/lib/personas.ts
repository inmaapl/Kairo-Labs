import type { Persona } from "./types";

export const BRAND = "Kairo Labs";
export const STUDIO = "Studio Clones";

/** Cristina, el primer clon. Se carga si todavía no hay ninguno guardado. */
export const CRISTINA: Persona = {
  id: "cristina",
  name: "Cristina",
  description:
    "20 años, española. Cercana, directa y con humor ligero. Habla de crear contenido y crecer en redes usando IA, sin vender nada. Dice abiertamente que es una presentadora creada con IA.",
  voiceId: "429460e82451437895686a8d2228def9",
  looks: [
    { id: "67a8ac9a3212fcb023eaaac72bec21ed", name: "Escritorio · chaqueta negra" },
    { id: "f9a1310c380d84b5ad2e0c993c7acbf6", name: "Pódcast" },
    { id: "e3c2e695f6b12119c5c91768d619f1ce", name: "Oficina de pie" },
    { id: "abeeaffd5ca98bef730c93793f0eb023", name: "Cafetería" },
    { id: "01dc61a5728ba7b097295e6aa7259754", name: "Sofá · sudadera lila" },
    { id: "977e5c2197dfd2308dd4519da1fc0cbf", name: "Calle · chaqueta de cuero" },
  ],
};

export const lookName = (personas: Persona[], lookId: string) =>
  personas.flatMap((p) => p.looks).find((l) => l.id === lookId)?.name ?? "Escena";
