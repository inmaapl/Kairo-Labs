import { deletePost, listPersonas, listPosts, savePost, updatePost } from "@/lib/store";
import { fail, ok } from "@/lib/http";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try { return ok(await listPosts()); } catch (e) { return fail(e); }
}

export async function POST(req: Request) {
  try {
    const b = await req.json();
    const persona = (await listPersonas()).find((x) => x.id === b.personaId) ?? (await listPersonas())[0];
    const p: Post = {
      id: crypto.randomUUID().slice(0, 8), personaId: persona.id,
      date: b.date, time: b.time ?? "19:30", sceneId: b.sceneId ?? persona.looks[0]?.id ?? "",
      title: b.title ?? "Nueva idea", hook: "", script: b.script ?? "", caption: b.caption ?? "",
      status: b.script ? "guion" : "idea", updatedAt: "",
    };
    return ok(await savePost(p));
  } catch (e) { return fail(e); }
}

const EDITABLE = ["personaId", "date", "time", "sceneId", "title", "hook", "script", "caption", "status"] as const;

export async function PATCH(req: Request) {
  try {
    const b = await req.json();
    const patch = Object.fromEntries(EDITABLE.filter((k) => k in b).map((k) => [k, b[k]]));
    return ok(await updatePost(b.id, patch));
  } catch (e) { return fail(e); }
}

export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return fail("Falta id", 400);
    await deletePost(id);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
