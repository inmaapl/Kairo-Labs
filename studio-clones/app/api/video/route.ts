import { createVideo } from "@/lib/heygen";
import { getPersona, getPost, updatePost } from "@/lib/store";
import { fail, ok } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    const p = await getPost(id);
    if (!p) return fail("Publicación no encontrada", 404);
    if (!p.script.trim()) return fail("Escribe el guion antes de generar el vídeo", 400);
    const persona = await getPersona(p.personaId);
    if (!persona) return fail("Este clon ya no existe en Studio Clones", 400);
    if (!persona.looks.some((l) => l.id === p.sceneId)) return fail(`Ese look no es de ${persona.name}`, 400);
    const videoId = await createVideo(p.sceneId, persona.voiceId, p.script);
    return ok(await updatePost(id, { heygenVideoId: videoId, videoUrl: undefined, status: "generando", error: undefined }));
  } catch (e) { return fail(e); }
}
