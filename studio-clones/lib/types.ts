export type Status =
  | "idea"        // solo tema
  | "guion"       // guion y texto listos
  | "generando"   // HeyGen está creando el vídeo
  | "video"       // vídeo listo, pendiente de tu visto bueno
  | "aprobado"    // aprobado: se publicará solo a su hora
  | "publicado"
  | "error";

export type Look = { id: string; name: string };

/** Un clon de Studio Clones: presentadora o presentador creado con IA. */
export type Persona = {
  id: string;          // slug, p. ej. "cristina"
  name: string;
  description: string; // edad, forma de hablar, temas: lo que Claude necesita para escribir como ella/él
  voiceId: string;     // voz de HeyGen
  looks: Look[];       // looks (escenas) de HeyGen
};

export type Post = {
  id: string;
  personaId: string;
  date: string;       // AAAA-MM-DD
  time: string;       // HH:MM (hora de Madrid)
  sceneId: string;    // id del look de HeyGen
  title: string;
  hook: string;
  script: string;
  caption: string;
  status: Status;
  heygenVideoId?: string;
  videoUrl?: string;  // copia propia en Vercel Blob (URL estable)
  igMediaId?: string;
  fbVideoId?: string;
  error?: string;
  updatedAt: string;
};
