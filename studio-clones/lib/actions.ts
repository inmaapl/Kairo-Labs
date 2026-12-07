import { put } from "@vercel/blob";
import { getPost, updatePost } from "./store";
import { videoStatus } from "./heygen";
import { publishFacebookVideo, publishInstagramReel } from "./meta";
import type { Post } from "./types";

/** Consulta HeyGen y, si el vídeo está listo, guarda una copia propia en Vercel Blob. */
export async function refreshVideo(id: string): Promise<Post> {
  const p = await getPost(id);
  if (!p?.heygenVideoId) throw new Error("Esta publicación aún no tiene vídeo");
  const st = await videoStatus(p.heygenVideoId);
  if (st.status === "failed") return updatePost(id, { status: "error", error: st.error ?? "HeyGen falló" });
  if (st.status !== "completed" || !st.videoUrl) return p;
  if (p.videoUrl) return p.status === "generando" ? updatePost(id, { status: "video" }) : p;
  const mp4 = await fetch(st.videoUrl);
  if (!mp4.ok) throw new Error("No he podido descargar el vídeo de HeyGen");
  const blob = await put(`studio-clones/${p.personaId}/${p.date}-${p.id}.mp4`, await mp4.arrayBuffer(), {
    access: "public",
    contentType: "video/mp4",
    addRandomSuffix: true,
  });
  return updatePost(id, { videoUrl: blob.url, status: p.status === "generando" ? "video" : p.status, error: undefined });
}

/** Publica en Instagram y Facebook. Solo se llama con tu botón o con el cron para posts «aprobado». */
export async function publishPost(id: string, where: { ig: boolean; fb: boolean }): Promise<Post> {
  const p = await getPost(id);
  if (!p) throw new Error("Publicación no encontrada");
  if (!p.videoUrl) throw new Error("Falta el vídeo");
  const patch: Partial<Post> = {};
  const errors: string[] = [];
  if (where.ig && !p.igMediaId) {
    try { patch.igMediaId = await publishInstagramReel(p.videoUrl, p.caption); }
    catch (e) { errors.push((e as Error).message); }
  }
  if (where.fb && !p.fbVideoId) {
    try { patch.fbVideoId = await publishFacebookVideo(p.videoUrl, p.caption); }
    catch (e) { errors.push((e as Error).message); }
  }
  const done = (!where.ig || patch.igMediaId || p.igMediaId) && (!where.fb || patch.fbVideoId || p.fbVideoId);
  return updatePost(id, { ...patch, status: done ? "publicado" : "error", error: errors.join(" · ") || undefined });
}
