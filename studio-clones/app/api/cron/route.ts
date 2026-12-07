import { listPosts } from "@/lib/store";
import { publishPost, refreshVideo } from "@/lib/actions";
import { nowMadrid } from "@/lib/time";
import { fail, ok } from "@/lib/http";

export const maxDuration = 300;

// Publica solo lo que TÚ has marcado como «aprobado» y cuya hora ya ha llegado.
export async function GET() {
  try {
    const now = nowMadrid();
    const log: string[] = [];
    for (const p of await listPosts()) {
      if (p.status === "generando") {
        await refreshVideo(p.id).catch((e) => log.push(`${p.id}: ${e.message}`));
      }
      if (p.status === "aprobado" && `${p.date} ${p.time}` <= now) {
        const r = await publishPost(p.id, { ig: true, fb: true });
        log.push(`${p.id}: ${r.status}${r.error ? ` (${r.error})` : ""}`);
      }
    }
    return ok({ now, log });
  } catch (e) { return fail(e); }
}
