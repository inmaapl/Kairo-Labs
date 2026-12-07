import { publishPost } from "@/lib/actions";
import { fail, ok } from "@/lib/http";

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const { id, ig = true, fb = true } = await req.json();
    return ok(await publishPost(id, { ig, fb }));
  } catch (e) { return fail(e); }
}
