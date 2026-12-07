// Publicación directa con la API Graph de Meta.
// Necesita: META_PAGE_ACCESS_TOKEN (token de página de larga duración),
// META_IG_USER_ID (cuenta profesional de Instagram unida a la página) y META_PAGE_ID.
const V = process.env.META_GRAPH_VERSION ?? "v23.0";
const G = `https://graph.facebook.com/${V}`;
const token = () => process.env.META_PAGE_ACCESS_TOKEN ?? "";

async function call(path: string, params: Record<string, string>, method: "GET" | "POST" = "POST") {
  const body = new URLSearchParams({ ...params, access_token: token() });
  const url = method === "GET" ? `${G}/${path}?${body}` : `${G}/${path}`;
  const res = await fetch(url, method === "GET" ? { cache: "no-store" } : { method, body });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(`Meta: ${json.error?.message ?? JSON.stringify(json)}`);
  return json;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sube un Reel a Instagram y lo publica. Devuelve el id de la publicación. */
export async function publishInstagramReel(videoUrl: string, caption: string): Promise<string> {
  const ig = process.env.META_IG_USER_ID ?? "";
  const container = await call(`${ig}/media`, {
    media_type: "REELS",
    video_url: videoUrl,
    caption,
    share_to_feed: "true",
  });
  // Instagram procesa el vídeo; esperamos hasta ~4 minutos
  for (let i = 0; i < 48; i++) {
    const st = await call(container.id, { fields: "status_code,status" }, "GET");
    if (st.status_code === "FINISHED") break;
    if (st.status_code === "ERROR" || st.status_code === "EXPIRED")
      throw new Error(`Instagram no ha podido procesar el vídeo: ${st.status}`);
    await wait(5000);
    if (i === 47) throw new Error("Instagram tarda demasiado en procesar el vídeo. Vuelve a intentarlo.");
  }
  const pub = await call(`${ig}/media_publish`, { creation_id: container.id });
  return pub.id as string;
}

/** Publica el vídeo en la página de Facebook. Devuelve el id del vídeo. */
export async function publishFacebookVideo(videoUrl: string, description: string): Promise<string> {
  const page = process.env.META_PAGE_ID ?? "";
  const res = await call(`${page}/videos`, { file_url: videoUrl, description });
  return res.id as string;
}
