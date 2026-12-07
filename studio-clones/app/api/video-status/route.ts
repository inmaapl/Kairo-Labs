import { refreshVideo } from "@/lib/actions";
import { fail, ok } from "@/lib/http";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { id } = await req.json();
    return ok(await refreshVideo(id));
  } catch (e) { return fail(e); }
}
