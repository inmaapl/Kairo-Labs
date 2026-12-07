import { generateWeek } from "@/lib/claude";
import { listPersonas, listPosts, savePost } from "@/lib/store";
import { addDays } from "@/lib/time";
import { fail, ok } from "@/lib/http";

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { startDate, days = 7, notes = "", personaIds = [] } = await req.json();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return fail("Fecha de inicio no válida", 400);
    const all = await listPersonas();
    const personas = personaIds.length ? all.filter((p) => personaIds.includes(p.id)) : all;
    if (!personas.length) return fail("Elige al menos un clon", 400);
    if (personas.some((p) => !p.looks.length)) return fail("Algún clon no tiene looks", 400);
    const previousTitles = (await listPosts()).map((p) => p.title);
    const plan = await generateWeek({ personas, days: Math.min(Math.max(Number(days), 1), 7), notes, previousTitles });
    const saved = [];
    for (const x of plan.posts) {
      saved.push(await savePost({
        id: crypto.randomUUID().slice(0, 8), personaId: x.persona_id,
        date: addDays(startDate, x.day_offset), time: x.time, sceneId: x.scene_id,
        title: x.title, hook: x.hook, script: x.script, caption: x.caption,
        status: "guion", updatedAt: "",
      }));
    }
    return ok(saved);
  } catch (e) { return fail(e); }
}
