"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/login", { method: "POST", body: JSON.stringify({ password: pw }) });
    if (r.ok) location.href = "/";
    else setErr((await r.json()).error);
  }
  return (
    <form className="login" onSubmit={submit}>
      <p className="brand">Kairo Labs</p>
      <h1>Studio Clones</h1>
      <label>Contraseña<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></label>
      <button className="primary" type="submit">Entrar</button>
      {err && <p className="err">{err}</p>}
    </form>
  );
}
