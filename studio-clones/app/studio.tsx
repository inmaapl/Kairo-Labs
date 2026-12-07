"use client";
import { useCallback, useEffect, useState } from "react";
import type { Look, Persona, Post, Status } from "@/lib/types";
import { BRAND, STUDIO, lookName } from "@/lib/personas";

const LABEL: Record<Status, string> = {
  idea: "Idea", guion: "Guion listo", generando: "Generando vídeo…", video: "Vídeo listo · revisar",
  aprobado: "Aprobado · se publica solo", publicado: "Publicado", error: "Error",
};
const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const fmt = (d: string) => { const x = new Date(`${d}T12:00:00`); return `${DAYS[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
const weekOf = (d: string) => { const x = new Date(`${d}T12:00:00`); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10); };
const nextMonday = () => { const x = new Date(); x.setDate(x.getDate() + ((8 - x.getDay()) % 7 || 7)); return x.toISOString().slice(0, 10); };

async function api<T>(path: string, method: string, body?: unknown): Promise<T> {
  const r = await fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { location.href = "/login"; throw new Error("Sesión caducada"); }
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "Error");
  return j;
}

type Run = (k: string, f: () => Promise<unknown>) => void;

export default function Studio() {
  const [tab, setTab] = useState<"cal" | "clones">("cal");
  const [posts, setPosts] = useState<Post[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [ps, pe] = await Promise.all([api<Post[]>("/api/posts", "GET"), api<Persona[]>("/api/personas", "GET")]);
    setPosts(ps); setPersonas(pe);
  }, []);
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, [load]);

  // Mientras haya vídeos generándose, pregunta a HeyGen cada 30 s
  useEffect(() => {
    const pending = posts.filter((p) => p.status === "generando");
    if (!pending.length) return;
    const t = setTimeout(async () => {
      for (const p of pending) await api("/api/video-status", "POST", { id: p.id }).catch(() => {});
      load();
    }, 30000);
    return () => clearTimeout(t);
  }, [posts, load]);

  const run: Run = async (key, fn) => {
    setBusy(key); setMsg("");
    try { await fn(); await load(); } catch (e) { setMsg((e as Error).message); } finally { setBusy(""); }
  };

  return (
    <div className="wrap">
      <header className="top">
        <div>
          <p className="brand">{BRAND}</p>
          <h1>{STUDIO}</h1>
        </div>
        <nav className="row" aria-label="Secciones">
          <button className={tab === "cal" ? "tab on" : "tab"} onClick={() => setTab("cal")}>Calendario</button>
          <button className={tab === "clones" ? "tab on" : "tab"} onClick={() => setTab("clones")}>Clones ({personas.length})</button>
          <button onClick={() => api("/api/login", "DELETE").then(() => (location.href = "/login"))}>Salir</button>
        </nav>
      </header>
      {msg && <p className="err" role="alert">{msg}</p>}
      {tab === "cal"
        ? <Calendar posts={posts} personas={personas} busy={busy} run={run} />
        : <Clones personas={personas} busy={busy} run={run} />}
    </div>
  );
}

/* ---------------- Calendario ---------------- */

function Calendar({ posts, personas, busy, run }: { posts: Post[]; personas: Persona[]; busy: string; run: Run }) {
  const [start, setStart] = useState(nextMonday());
  const [days, setDays] = useState(7);
  const [notes, setNotes] = useState("");
  const [who, setWho] = useState("todos");
  const [filter, setFilter] = useState("todos");

  const shown = filter === "todos" ? posts : posts.filter((p) => p.personaId === filter);
  const weeks = shown.reduce<Record<string, Post[]>>((acc, p) => ((acc[weekOf(p.date)] ??= []).push(p), acc), {});

  return (
    <>
      <div className="panel">
        <label>Empieza el<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>Días<input type="number" min={1} max={7} value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: 80 }} /></label>
        <label>Presenta
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="todos">Todos los clones (repartir)</option>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label style={{ flex: 1, minWidth: 240 }}>Indicaciones para Claude (opcional)
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="p. ej. esta semana, ideas para Navidad" />
        </label>
        <button className="primary" disabled={!!busy} onClick={() => run("plan", () => api("/api/plan", "POST", { startDate: start, days, notes, personaIds: who === "todos" ? [] : [who] }))}>
          {busy === "plan" ? "Escribiendo guiones…" : "Generar semana"}
        </button>
      </div>

      <div className="row" style={{ marginTop: 14 }}>
        <label className="inline">Ver
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="todos">Todos los clones</option>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        {!posts.length && <button onClick={() => run("seed", () => api("/api/seed", "POST"))} disabled={!!busy}>Importar semana 1 de Cristina</button>}
      </div>

      {Object.entries(weeks).sort().map(([wk, list]) => (
        <section key={wk}>
          <h2>Semana del {fmt(wk)}</h2>
          <div className="grid">{list.map((p) => <Card key={p.id} p={p} personas={personas} busy={busy} run={run} />)}</div>
        </section>
      ))}
      {!posts.length && <p className="mut" style={{ marginTop: 24 }}>Aún no hay publicaciones. Importa la semana 1 o genera una semana nueva.</p>}
    </>
  );
}

function Card({ p, personas, busy, run }: { p: Post; personas: Persona[]; busy: string; run: Run }) {
  const [d, setD] = useState(p);
  useEffect(() => setD(p), [p]);
  const dirty = JSON.stringify(d) !== JSON.stringify(p);
  const set = (k: keyof Post) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });
  const persona = personas.find((x) => x.id === d.personaId);
  const changePersona = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const np = personas.find((x) => x.id === e.target.value);
    setD({ ...d, personaId: e.target.value, sceneId: np?.looks[0]?.id ?? "" });
  };
  const locked = p.status === "publicado";
  const b = (k: string) => busy === `${k}:${p.id}`;

  return (
    <article className={`card ${p.status}`}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <strong>{fmt(p.date)} · {p.time} · {persona?.name ?? "Clon borrado"}</strong>
        <span className={`badge ${p.status}`}>{LABEL[p.status]}</span>
      </div>
      {p.videoUrl && <video src={p.videoUrl} controls preload="metadata" playsInline />}
      <div className="row">
        <input type="date" value={d.date} onChange={set("date")} disabled={locked} aria-label="Fecha" />
        <input type="time" value={d.time} onChange={set("time")} disabled={locked} aria-label="Hora" />
      </div>
      <div className="row">
        <select value={d.personaId} onChange={changePersona} disabled={locked || !!p.heygenVideoId} aria-label="Clon">
          {personas.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <select value={d.sceneId} onChange={set("sceneId")} disabled={locked} aria-label="Look">
          {(persona?.looks ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>
      <input value={d.title} onChange={set("title")} disabled={locked} aria-label="Título" />
      <label>Guion (lo que dice el clon)<textarea rows={4} value={d.script} onChange={set("script")} disabled={locked} placeholder={p.heygenVideoId ? "Vídeo ya hecho en HeyGen" : ""} /></label>
      <label>Texto del post<textarea rows={4} value={d.caption} onChange={set("caption")} disabled={locked} /></label>
      {p.error && <p className="err">{p.error}</p>}
      <p className="mut">{lookName(personas, p.sceneId)}{p.igMediaId ? " · en Instagram" : ""}{p.fbVideoId ? " · en Facebook" : ""}</p>

      <div className="row">
        {dirty && <button className="primary" disabled={!!busy} onClick={() => run(`save:${p.id}`, () => api("/api/posts", "PATCH", d))}>Guardar cambios</button>}
        {!locked && !dirty && d.script.trim() && p.status !== "generando" && (
          <button disabled={!!busy} onClick={() => confirm(p.videoUrl ? "¿Rehacer el vídeo? Gasta créditos de HeyGen." : "¿Generar el vídeo en HeyGen? Gasta créditos.") && run(`video:${p.id}`, () => api("/api/video", "POST", { id: p.id }))}>
            {b("video") ? "Enviando…" : p.videoUrl ? "Rehacer vídeo" : "Generar vídeo"}
          </button>
        )}
        {p.status === "generando" && <button disabled={!!busy} onClick={() => run(`st:${p.id}`, () => api("/api/video-status", "POST", { id: p.id }))}>Comprobar vídeo</button>}
        {p.status === "video" && !dirty && <button disabled={!!busy} onClick={() => run(`ap:${p.id}`, () => api("/api/posts", "PATCH", { id: p.id, status: "aprobado" }))}>Aprobar para su hora</button>}
        {p.status === "aprobado" && <button disabled={!!busy} onClick={() => run(`ap:${p.id}`, () => api("/api/posts", "PATCH", { id: p.id, status: "video" }))}>Quitar aprobación</button>}
        {p.videoUrl && !locked && !dirty && (
          <button disabled={!!busy} onClick={() => confirm("¿Publicar ahora en Instagram y Facebook?") && run(`pub:${p.id}`, () => api("/api/publish", "POST", { id: p.id }))}>
            {b("pub") ? "Publicando…" : "Publicar ahora"}
          </button>
        )}
        {!locked && <button disabled={!!busy} onClick={() => confirm("¿Borrar esta publicación del calendario?") && run(`del:${p.id}`, () => api(`/api/posts?id=${p.id}`, "DELETE"))}>Borrar</button>}
      </div>
    </article>
  );
}

/* ---------------- Studio Clones ---------------- */

const EMPTY: Persona = { id: "", name: "", description: "", voiceId: "", looks: [] };

function Clones({ personas, busy, run }: { personas: Persona[]; busy: string; run: Run }) {
  const [edit, setEdit] = useState<Persona | null>(null);
  return (
    <>
      <p className="mut" style={{ marginTop: 18 }}>Los clones que presentan en el perfil. Claude escribe con la personalidad de cada uno y HeyGen usa sus looks y su voz.</p>
      <div className="grid" style={{ marginTop: 12 }}>
        {personas.map((p) => (
          <article key={p.id} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong style={{ fontSize: 18 }}>{p.name}</strong>
              <span className="badge">{p.looks.length} looks</span>
            </div>
            <p style={{ margin: 0 }}>{p.description}</p>
            <p className="mut" style={{ margin: 0 }}>{p.looks.map((l) => l.name).join(" · ")}</p>
            <div className="row">
              <button onClick={() => setEdit(p)}>Editar</button>
              <button disabled={!!busy} onClick={() => confirm(`¿Quitar a ${p.name} de Studio Clones?`) && run(`delp:${p.id}`, () => api(`/api/personas?id=${p.id}`, "DELETE"))}>Quitar</button>
            </div>
          </article>
        ))}
        <article className="card add">
          <strong>Nuevo clon</strong>
          <p className="mut" style={{ margin: 0 }}>Necesitas sus looks y su voz creados en HeyGen.</p>
          <button className="primary" onClick={() => setEdit(EMPTY)}>Añadir clon</button>
        </article>
      </div>
      {edit && <CloneForm initial={edit} busy={busy} onClose={() => setEdit(null)} save={(p) => run("savep", async () => { await api("/api/personas", "PUT", p); setEdit(null); })} />}
    </>
  );
}

function CloneForm({ initial, busy, onClose, save }: { initial: Persona; busy: string; onClose: () => void; save: (p: Persona) => void }) {
  const [p, setP] = useState<Persona>({ ...initial, looks: initial.looks.length ? initial.looks : [{ id: "", name: "" }] });
  const setLook = (i: number, k: keyof Look, v: string) => setP({ ...p, looks: p.looks.map((l, j) => (j === i ? { ...l, [k]: v } : l)) });
  return (
    <form className="panel form" onSubmit={(e) => { e.preventDefault(); save(p); }}>
      <h3 style={{ margin: 0, width: "100%" }}>{initial.id ? `Editar a ${initial.name}` : "Nuevo clon"}</h3>
      <label>Nombre<input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required /></label>
      <label style={{ flex: 1, minWidth: 260 }}>Voz de HeyGen (id)<input value={p.voiceId} onChange={(e) => setP({ ...p, voiceId: e.target.value })} required /></label>
      <label style={{ width: "100%" }}>Personalidad (edad, forma de hablar, temas)
        <textarea rows={3} value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} />
      </label>
      <div style={{ width: "100%" }}>
        <p className="mut" style={{ margin: "0 0 6px" }}>Looks de HeyGen</p>
        {p.looks.map((l, i) => (
          <div className="row" key={i} style={{ marginBottom: 6 }}>
            <input placeholder="Nombre del look" value={l.name} onChange={(e) => setLook(i, "name", e.target.value)} aria-label="Nombre del look" />
            <input placeholder="id del look" value={l.id} onChange={(e) => setLook(i, "id", e.target.value)} style={{ flex: 1, minWidth: 220 }} aria-label="id del look" />
            <button type="button" onClick={() => setP({ ...p, looks: p.looks.filter((_, j) => j !== i) })}>Quitar</button>
          </div>
        ))}
        <button type="button" onClick={() => setP({ ...p, looks: [...p.looks, { id: "", name: "" }] })}>Añadir look</button>
      </div>
      <div className="row">
        <button className="primary" type="submit" disabled={!!busy}>Guardar</button>
        <button type="button" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}
