import { deletePersona, listPersonas, listPosts, savePersona } from "@/lib/store";
import { fail, ok } from "@/lib/http";
import type { Look } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try { return ok(await listPersonas()); } catch (e) { return fail(e); }
}

// Crear o editar un clon
export async function PUT(req: Request) {
  try {
    const b = await req.json();
    const name = String(b.name ?? "").trim();
    if (!name) return fail("Falta el nombre", 400);
    const id = b.id || name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const looks: Look[] = (b.looks ?? []).filter((l: Look) => l.id?.trim()).map((l: Look) => ({ id: l.id.trim(), name: l.name?.trim() || "Look" }));
    if (!String(b.voiceId ?? "").trim()) return fail("Falta la voz de HeyGen", 400);
    return ok(await savePersona({ id, name, description: String(b.description ?? ""), voiceId: String(b.voiceId).trim(), looks }));
  } catch (e) { return fail(e); }
}

export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return fail("Falta id", 400);
    if ((await listPosts()).some((p) => p.personaId === id && p.status !== "publicado"))
      return fail("Este clon tiene publicaciones pendientes en el calendario", 400);
    await deletePersona(id);
    return ok({ ok: true });
  } catch (e) { return fail(e); }
}
