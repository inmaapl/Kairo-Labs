import { listPosts, savePost } from "@/lib/store";
import { fail, ok } from "@/lib/http";
import type { Post } from "@/lib/types";

// Importa la semana 1 de Cristina (vídeos ya hechos en HeyGen). Solo si el calendario está vacío.
const W1: Omit<Post, "status" | "updatedAt">[] = [
  { personaId: "cristina", id: "d1", date: "2026-12-08", time: "19:30", sceneId: "67a8ac9a3212fcb023eaaac72bec21ed", heygenVideoId: "f65e555aa0e2a4284763f124833bb5af",
    title: "Hola, soy Cristina… y no existo", hook: "", script: "",
    caption: "Esta cara, esta voz… todo es IA 🤖\nY aun así publico cada semana. Aquí te enseño cómo, paso a paso.\n#inteligenciaartificial #avatarIA #creaciondecontenido" },
  { personaId: "cristina", id: "d2", date: "2026-12-09", time: "19:30", sceneId: "f9a1310c380d84b5ad2e0c993c7acbf6", heygenVideoId: "9dbeb2bf72638602bfbe4177b9dd29d4",
    title: "La mayoría de avatares de IA dan un poco de grima", hook: "", script: "",
    caption: "Si tu avatar da grima, el problema no es la herramienta. Es el guion.\n👇 Comenta GUION y te paso mi plantilla.\n#guiones #reels #avatarIA" },
  { personaId: "cristina", id: "d3", date: "2026-12-10", time: "19:30", sceneId: "e3c2e695f6b12119c5c91768d619f1ce", heygenVideoId: "6f2b93a6103236e990e263d628af476d",
    title: "Llevas meses diciendo: esta semana empiezo", hook: "", script: "",
    caption: "¿Cuántas veces has dicho «esta semana empiezo a publicar»?\nGrabarte no debería costarte tres horas.\n#marketingdigital #contenido #emprendedoras" },
  { personaId: "cristina", id: "d4", date: "2026-12-11", time: "19:30", sceneId: "abeeaffd5ca98bef730c93793f0eb023", heygenVideoId: "3d73a7ba503b7ea0633a766bc8a1beb8",
    title: "Cambia los tres primeros segundos", hook: "", script: "",
    caption: "Los 3 primeros segundos lo deciden todo.\nGuárdalo para tu próximo reel 📌\n#tipsinstagram #reels #ganchos" },
  { personaId: "cristina", id: "d5", date: "2026-12-12", time: "12:30", sceneId: "01dc61a5728ba7b097295e6aa7259754", heygenVideoId: "c845fb5252f7b6478f994b059f7c1e6f",
    title: "Me preguntáis si esto es real", hook: "", script: "",
    caption: "Spoiler: no tengo sofá 😅\nPregúntame lo que quieras y te respondo en vídeo.\n#avatarIA #inteligenciaartificial" },
  { personaId: "cristina", id: "d6", date: "2026-12-13", time: "12:30", sceneId: "977e5c2197dfd2308dd4519da1fc0cbf", heygenVideoId: "5686b5146f5205d8551ccc9a41a9b63d",
    title: "Tu mejor vídeo es el que publicas", hook: "", script: "",
    caption: "No esperes al momento perfecto.\nEmpezamos juntas 💜\n#motivacion #creadorasdecontenido" },
];

export async function POST() {
  try {
    if ((await listPosts()).length) return fail("El calendario ya tiene publicaciones", 400);
    for (const p of W1) await savePost({ ...p, status: "generando", updatedAt: "" });
    return ok({ imported: W1.length });
  } catch (e) { return fail(e); }
}
