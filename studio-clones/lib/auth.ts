// Sesión simple: una sola usuaria, contraseña en APP_PASSWORD, cookie firmada con HMAC.
export const COOKIE = "cs_session";
const enc = new TextEncoder();

async function hmac(data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(process.env.SESSION_SECRET ?? ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Buffer.from(sig).toString("base64url");
}

export async function makeToken() {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 días
  return `${exp}.${await hmac(String(exp))}`;
}

export async function checkToken(token?: string) {
  if (!token || !process.env.SESSION_SECRET) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sig === (await hmac(exp));
}
