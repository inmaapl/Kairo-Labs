import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, checkToken } from "@/lib/auth";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/login") || pathname.startsWith("/api/login")) return NextResponse.next();
  // El cron de Vercel entra con CRON_SECRET
  if (pathname === "/api/cron") {
    const secret = process.env.CRON_SECRET;
    const ok = !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
    return ok ? NextResponse.next() : new NextResponse("No autorizado", { status: 401 });
  }
  if (await checkToken(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if (pathname.startsWith("/api/")) return new NextResponse("No autorizado", { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = { matcher: ["/((?!_next/|favicon.ico).*)"] };
