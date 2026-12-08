# Handoff · Kairo Labs / Studio Clones

Fecha de corte: 2026-12-07. Idioma de trabajo con la usuaria: español de España.

---

## 1. Objetivo general del proyecto

**Usuaria:** Inma, estudiante de marketing y fundadora de **Kairo Labs**, una agencia de IA. También tiene un sistema propio, Viralix (viralix-beta.vercel.app), que **no quiere vender todavía**.

**Meta de negocio:** hacer crecer en seguidores un perfil de Instagram al estilo de neonai.studio: reels cortos presentados por personajes generados con IA.
- Perfil: **@clubclonia**. Tenía 0 seguidores y 2 publicaciones antiguas, que hay que archivar.
- Marca del perfil: **Kairo Labs → Studio Clones**.
- En el perfil hablan varios "clones" creados con IA. El primero es **Cristina**. Habrá más.

**Qué se construye:** una **web app privada (Next.js en Vercel)** para que Inma gestione todo:
1. **Calendario de contenido** por semanas, con el estado de cada reel.
2. **«Generar semana»**: Claude escribe los guiones y los textos de los posts.
3. **«Generar vídeo»**: HeyGen genera el vídeo, solo con sincronización labial.
4. **Publicación** en Instagram (Reels) y en la página de Facebook mediante la **API Graph de Meta directa**.
5. **Gestión de clones**: cada clon tiene personalidad, voz de HeyGen y looks.

El usuario objetivo de la app es solo Inma, que entra con contraseña. La audiencia del contenido son personas que quieren crear contenido y crecer en redes usando IA.

---

## 2. Stack tecnológico y entorno

| Pieza | Detalle |
|---|---|
| Framework | **Next.js 16.5.1**, App Router, TypeScript estricto, React 19.2 |
| Auth / middleware | `proxy.ts`. En Next 16 sustituye a `middleware.ts`; la función exportada se llama `proxy` |
| IA de guiones | `@anthropic-ai/sdk` ^1.18.0, modelo **`claude-opus-5-5`**, `client.beta.messages.parse` + `betaZodOutputFormat` (salida JSON estructurada), `effort: "medium"`, fallbacks del servidor (`betas: ["server-side-fallback-2026-07-01"]`, `fallbacks: "default"`) |
| Validación | `zod` ^4.6.7 |
| Base de datos | **Upstash Redis** (`@upstash/redis` ^1.41.1) a través del Marketplace de Vercel. Variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`; acepta también `UPSTASH_REDIS_REST_*` |
| Almacenamiento de vídeo | **Vercel Blob** (`@vercel/blob` ^2.9.0). Copia estable del MP4, porque las URL de HeyGen caducan |
| Vídeo | API REST de HeyGen: `POST https://api.heygen.com/v2/video/generate` y `GET /v1/video_status.get` |
| Publicación | API Graph de Meta, `https://graph.facebook.com/${META_GRAPH_VERSION}`, por defecto `v23.0` |
| Cron | Vercel Cron, `vercel.json`: `0 18 * * *` (diario, 19:00 Madrid en invierno; límite del plan Hobby) |
| Node local | v22.23.5, npm 10.9.9 |
| Repositorio | **https://github.com/inmaapl/kairo-labs**, rama `main`. La app está en **`studio-clones/`** |
| Despliegue | Vercel, aún **no desplegado**. Root Directory = `studio-clones` |

**Variables de entorno** (`studio-clones/.env.example`). Las pone Inma en Vercel; **nunca** se escriben en el código ni en el chat.

```env
APP_PASSWORD=          # contraseña de acceso
SESSION_SECRET=        # secreto HMAC de la cookie
ANTHROPIC_API_KEY=
HEYGEN_API_KEY=
META_PAGE_ACCESS_TOKEN=   # token de página de larga duración
META_IG_USER_ID=          # instagram_business_account de la página
META_PAGE_ID=
META_GRAPH_VERSION=v23.0
KV_REST_API_URL=          # se rellena solo al conectar Upstash
KV_REST_API_TOKEN=
BLOB_READ_WRITE_TOKEN=    # se rellena solo al conectar Blob
CRON_SECRET=              # Vercel lo envía como Bearer al cron
```

**Recursos de HeyGen fuera de la app** (usados vía MCP de HeyGen en la sesión anterior):
- Plan Creator. Unos 1022 créditos al inicio; el saldo se renueva el 2026-12-18. **Los créditos de la API pueden ir aparte del plan: hay que verificarlo.**
- Grupo de avatar «Cristina · Clonia (personaje IA)»: `67a8ac9a3212fcb023eaaac72bec21ed`.
- Voz diseñada «Cristina · voz natural 20 años»: **`429460e82451437895686a8d2228def9`** (a Inma le encanta).
- Imagen de identidad reescalada: `https://resource2.heygen.ai/upscale_image/2d702cbe4dca41e0886a781720054efd/upscaled.png`
- Clon de voz de Inma «Inma Perdomo»: `ac33cdf542e44c9bb69e6043120a96f1`. No se usa para Cristina.

**Herramientas o conexiones vistas en el entorno anterior** (pueden no existir en el nuevo):
- MCP de HeyGen, Vercel, Make, Canva y artifacts de Claude.
- Make (zona eu1, org 6513544, team 987421): sus conexiones de Facebook están **caducadas** y las usan escenarios de Andalunet. No sirven para esto.
- El token de `graph.instagram.com` inyectado por el proxy es de la cuenta **andalunet_sevilla**, **no** de Studio Clones. No usarlo.
- El token de `gh` CLI era inválido. El push a GitHub funcionó a través del proxy git de la sesión tras `add_repo inmaapl/kairo-labs`.

---

## 3. Arquitectura y estructura de archivos

```
kairo-labs/                      (repo GitHub inmaapl/kairo-labs, rama main)
├── README.md                    Portada de Kairo Labs; enlaza los proyectos
└── studio-clones/               App Next.js (Root Directory en Vercel)
    ├── package.json             name: kairo-studio-clones; scripts dev/build/start/typecheck
    ├── tsconfig.json            strict, alias "@/*" → raíz de studio-clones
    ├── next.config.ts           images.unoptimized
    ├── vercel.json              cron diario → /api/cron
    ├── .env.example             variables necesarias (arriba)
    ├── README.md                puesta en marcha en Vercel + pasos de Meta
    ├── proxy.ts                 Protección: cookie firmada; /login y /api/login públicos;
    │                            /api/cron solo con "Authorization: Bearer $CRON_SECRET"
    ├── lib/
    │   ├── types.ts             Status, Look, Persona, Post
    │   ├── personas.ts          BRAND="Kairo Labs", STUDIO="Studio Clones", CRISTINA (semilla), lookName()
    │   ├── store.ts             Redis: hash "kairo:posts" y hash "kairo:personas"; CRUD;
    │   │                        listPersonas() siembra a CRISTINA si está vacío
    │   ├── auth.ts              makeToken/checkToken: "exp.HMAC-SHA256(exp)" con SESSION_SECRET, 30 días
    │   ├── claude.ts            generateWeek(): esquema Zod dinámico + system prompt multi-clon
    │   ├── heygen.ts            createVideo(lookId, voiceId, script), videoStatus(videoId)
    │   ├── meta.ts              publishInstagramReel(), publishFacebookVideo()
    │   ├── actions.ts           refreshVideo(): estado HeyGen → copia a Blob;
    │   │                        publishPost(): IG + FB, idempotente (no repite lo ya publicado)
    │   ├── time.ts              nowMadrid() "AAAA-MM-DD HH:MM", addDays()
    │   └── http.ts              ok()/fail() → NextResponse.json
    └── app/
        ├── layout.tsx           <title> Kairo Labs · Studio Clones; fuente Schibsted Grotesk
        ├── globals.css          marca morada (#6b2bd9 / lila #efe6ff), modo claro/oscuro
        ├── page.tsx             renderiza <Studio/>
        ├── studio.tsx           Cliente: pestañas Calendario / Clones; tarjetas; formulario de clon;
        │                        sondeo a HeyGen cada 30 s mientras haya posts "generando"
        ├── login/page.tsx       formulario de contraseña
        └── api/
            ├── login/route.ts        POST (crea cookie cs_session) · DELETE (logout)
            ├── posts/route.ts        GET lista · POST crea · PATCH edita (campos permitidos) · DELETE ?id=
            ├── personas/route.ts     GET · PUT crear/editar clon · DELETE ?id= (bloquea si tiene posts pendientes)
            ├── plan/route.ts         POST {startDate, days≤7, notes, personaIds[]} → Claude → posts "guion"
            ├── video/route.ts        POST {id} → HeyGen → "generando" (valida que el look sea del clon)
            ├── video-status/route.ts POST {id} → refreshVideo
            ├── publish/route.ts      POST {id, ig=true, fb=true} → publishPost (maxDuration 300)
            ├── cron/route.ts         GET: refresca "generando"; publica los "aprobado" con fecha+hora ≤ ahora (Madrid)
            └── seed/route.ts         POST: importa la semana 1 de Cristina (solo con el calendario vacío)
```

Copia local previa (no es la fuente de verdad): `/home/user/kairo-studio-clones` (repo git local con 3 commits). **La fuente de verdad es `inmaapl/kairo-labs`.**

---

## 4. Decisiones técnicas clave y reglas de negocio

### Decisiones de Inma (diálogo de opciones)
- Publicación: **«API de Meta directa»**. HeyGen no publica en Facebook y Make tiene las conexiones caducadas.
- Guiones: **«Sí, con Claude dentro»**, con el botón «Generar semana».
- Código: **repositorio en GitHub** y alojamiento en **Vercel**.
- Marca: **Kairo Labs** como agencia; dentro, **Studio Clones**; Cristina es un clon más. Por eso la app es **multi-clon**.

### Reglas obligatorias (NO romper)
1. **Nunca usar el gemelo digital en movimiento de Inma**, look `1caed887f0a244429066a51f742a906c` («Inma Perdomo – 1»). Reacción literal: «NO. NO COJAS ESE AVATAR. SALGO MUY MAL. nunca uses el video que sale en movimiento».
2. **Nunca nombrar a Inma** en los guiones («no digas que me ha creado Inma»). Los clones no dicen quién los creó. Pueden decir que son «un clon de IA de Kairo Labs».
3. Los clones **declaran ser IA** (perfil marcado como generado con IA; activar la etiqueta «Creado con IA» de Instagram).
4. Vídeos **solo con sincronización labial, sin edición** (sin subtítulos quemados, zooms ni efectos de montaje). Variedad mediante **looks distintos**: spots, outfits, pódcast, oficina, de pie…
5. **Cada escena o look es un vídeo distinto para un día distinto.** No se mezclan escenas en un mismo vídeo.
6. **Identidad corporativa morada**: `#6b2bd9`, lila `#efe6ff`, tipografía Schibsted Grotesk.
7. **Nada se publica sin el visto bueno explícito de Inma.** En la app, solo el botón «Publicar ahora» (con `confirm`) o posts marcados como «aprobado», que publica el cron. Fuera de la app, pedir un «sí» antes de publicar.
8. **Secretos** (Anthropic, HeyGen, Meta) solo en variables de entorno de Vercel. **Nunca** en el código, en commits ni en el chat.
9. No incluir el email ni datos personales de Inma en peticiones a servicios externos.
10. Antes de generar vídeos en HeyGen hay que confirmar, porque gastan créditos (la UI ya lo pide).

### Convenciones
- Textos de UI y errores en español. Comentarios de código en español.
- Fechas `AAAA-MM-DD` y horas `HH:MM` en **hora de Madrid**. El cron compara cadenas `"${date} ${time}" <= nowMadrid()`.
- Commits con este trailer:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01RgrgS1u5JxTNkZw7tfz4gL
  ```
- Modelo de Claude: `claude-opus-5-5` (por defecto; no bajar de modelo por coste sin que lo pida Inma).

### Máquina de estados de `Post.status`
```
idea → guion → generando → video → aprobado → publicado
                    ↘ error (HeyGen o Meta)            ↗ (publicar ahora desde "video")
```

### Esquemas de datos (`lib/types.ts`)
```ts
export type Status = "idea" | "guion" | "generando" | "video" | "aprobado" | "publicado" | "error";
export type Look = { id: string; name: string };
export type Persona = {
  id: string;          // slug, p. ej. "cristina"
  name: string;
  description: string; // personalidad que usa Claude
  voiceId: string;     // voz HeyGen
  looks: Look[];       // looks HeyGen (talking photo ids)
};
export type Post = {
  id: string; personaId: string;
  date: string; time: string; sceneId: string; // sceneId = id del look
  title: string; hook: string; script: string; caption: string;
  status: Status;
  heygenVideoId?: string; videoUrl?: string;   // videoUrl = Vercel Blob
  igMediaId?: string; fbVideoId?: string; error?: string;
  updatedAt: string;
};
```

### Clon semilla: Cristina (`lib/personas.ts`)
| Look | ID |
|---|---|
| Escritorio · chaqueta negra (base) | `67a8ac9a3212fcb023eaaac72bec21ed` |
| Pódcast | `f9a1310c380d84b5ad2e0c993c7acbf6` |
| Oficina de pie | `e3c2e695f6b12119c5c91768d619f1ce` |
| Cafetería | `abeeaffd5ca98bef730c93793f0eb023` |
| Sofá · sudadera lila | `01dc61a5728ba7b097295e6aa7259754` |
| Calle · chaqueta de cuero | `977e5c2197dfd2308dd4519da1fc0cbf` |

Descripción: «20 años, española. Cercana, directa y con humor ligero. Habla de crear contenido y crecer en redes usando IA, sin vender nada. Dice abiertamente que es una presentadora creada con IA.» Voz: `429460e82451437895686a8d2228def9`.

### System prompt de Claude (`lib/claude.ts`, resumen fiel)
- Rol: guionista de Studio Clones, el perfil de Kairo Labs. Los clones declaran ser IA. Enseñar a crear contenido y crecer con IA, sin vender.
- Inyecta cada clon: nombre, `persona_id`, descripción y sus looks con `scene_id`.
- Guion: a cámara, sin cortes; **35–55 palabras (13–20 s)**; primera frase = gancho; una idea; cierre con llamada a comentar, guardar o seguir; sin emojis, hashtags ni acotaciones; no nombrar personas reales ni a quien creó al clon; `scene_id` debe pertenecer al mismo clon.
- Texto del post: 2–4 líneas, 1–2 emojis, 3–5 hashtags en español.
- Horas: entre semana 19:00–20:30; fin de semana 12:00–13:30. No repetir el mismo look dos días seguidos. Con varios clones, repartir los días.
- El mensaje de usuario pasa: número de días, indicaciones opcionales y **títulos ya existentes, para no repetir temas**.
- Esquema de salida: `{ posts: [{ day_offset, time, persona_id (enum), scene_id (enum de looks), title, hook, script, caption }] }`.
- Gestión de `stop_reason`: `refusal` y `max_tokens` lanzan un error legible; `parsed_output` nulo también.

### Petición a HeyGen (`lib/heygen.ts`)
```ts
POST https://api.heygen.com/v2/video/generate   (header X-Api-Key)
{
  video_inputs: [{
    character: { type: "talking_photo", talking_photo_id: lookId },
    voice: { type: "text", input_text: script, voice_id: voiceId }
  }],
  dimension: { width: 1080, height: 1920 }
}
// Estado: GET /v1/video_status.get?video_id=… → data.status ("completed"/"failed"/…), data.video_url
```

### Publicación en Meta (`lib/meta.ts`)
- **Instagram:**
  1. `POST /{ig-user-id}/media` con `media_type=REELS`, `video_url`, `caption` y `share_to_feed=true`.
  2. Sondear `GET /{container}?fields=status_code,status` cada 5 s, hasta unos 4 minutos, hasta `FINISHED`.
  3. `POST /{ig-user-id}/media_publish` con `creation_id`.
- **Facebook:** `POST /{page-id}/videos` con `file_url` y `description`.
- Ambas usan `META_PAGE_ACCESS_TOKEN`. Para Instagram y Facebook se usa la URL de **Vercel Blob**, no la de HeyGen.

---

## 5. Estado actual (qué está hecho)

### App (código en `inmaapl/kairo-labs/studio-clones`, commit inicial en `main`)
- [x] Proyecto Next.js 16 creado. `tsc --noEmit` y `next build` pasan sin errores; los avisos de Upstash sin variables son esperados.
- [x] Login con contraseña y cookie HMAC. **Probado localmente:**
  - `/` sin sesión → 307 a `/login`;
  - `/api/*` sin sesión → 401;
  - contraseña mala → 401;
  - contraseña buena → 200;
  - `/api/cron` sin secreto → 401. Si `CRON_SECRET` no está definido, también se rechaza.
- [x] Calendario por semanas: tarjetas editables (fecha, hora, clon, look, título, guion, texto), filtro por clon, vídeo incrustado y estados.
- [x] «Generar semana» con selector de clon («Todos los clones (repartir)» o uno concreto).
- [x] «Generar vídeo», «Rehacer vídeo», «Comprobar vídeo» y sondeo automático cada 30 s.
- [x] Copia del MP4 a Vercel Blob al completarse.
- [x] «Aprobar para su hora», «Quitar aprobación», «Publicar ahora» (Instagram + Facebook) y «Borrar».
- [x] Pestaña **Clones**: listar, añadir, editar y quitar clones (nombre, voz, personalidad, looks nombre + id).
- [x] Cron diario que publica los aprobados vencidos.
- [x] «Importar semana 1 de Cristina» (`/api/seed`) con los 6 vídeos ya hechos.
- [x] README de puesta en marcha (Vercel + Meta) y README de Kairo Labs en la raíz.

### Contenido ya producido (fuera de la app)
**Semana 1, vídeos de Cristina en HeyGen** (todos 1080×1920, solo lip-sync, enviados a Inma):

| Día | Fecha | Hora | Look | HeyGen video_id | Título | Texto del post |
|---|---|---|---|---|---|---|
| d1 | Mar 8 dic | 19:30 | Escritorio | `f65e555aa0e2a4284763f124833bb5af` | Hola, soy Cristina… y no existo | Esta cara, esta voz… todo es IA 🤖 / Y aun así publico cada semana. Aquí te enseño cómo, paso a paso. / #inteligenciaartificial #avatarIA #creaciondecontenido |
| d2 | Mié 9 dic | 19:30 | Pódcast | `9dbeb2bf72638602bfbe4177b9dd29d4` | La mayoría de avatares de IA dan un poco de grima | Si tu avatar da grima, el problema no es la herramienta. Es el guion. / 👇 Comenta GUION y te paso mi plantilla. / #guiones #reels #avatarIA |
| d3 | Jue 10 dic | 19:30 | Oficina de pie | `6f2b93a6103236e990e263d628af476d` | Llevas meses diciendo: esta semana empiezo | ¿Cuántas veces has dicho «esta semana empiezo a publicar»? / Grabarte no debería costarte tres horas. / #marketingdigital #contenido #emprendedoras |
| d4 | Vie 11 dic | 19:30 | Cafetería | `3d73a7ba503b7ea0633a766bc8a1beb8` | Cambia los tres primeros segundos | Los 3 primeros segundos lo deciden todo. / Guárdalo para tu próximo reel 📌 / #tipsinstagram #reels #ganchos |
| d5 | Sáb 12 dic | 12:30 | Sofá | `c845fb5252f7b6478f994b059f7c1e6f` | Me preguntáis si esto es real | Spoiler: no tengo sofá 😅 / Pregúntame lo que quieras y te respondo en vídeo. / #avatarIA #inteligenciaartificial |
| d6 | Dom 13 dic | 12:30 | Calle | `5686b5146f5205d8551ccc9a41a9b63d` | Tu mejor vídeo es el que publicas | No esperes al momento perfecto. / Empezamos juntas 💜 / #motivacion #creadorasdecontenido |

**Semana 2 (14–18 dic): clips de otra conversación («agencia Inma Perdomo»).**
- Son dos tomas por día. No conozco sus guiones y no tienen subtítulos.
- No se importan en la app (el seed solo incluye la semana 1).
- Sus textos de post están **pendientes**.

| Día | Escena | Toma 1 | Toma 2 |
|---|---|---|---|
| Lun 14 | Pódcast morado | `cd9e0f48239a92cbce438e1ddfdbe8d3` | `0406136a261c57961c21ad6b287ec7b6` |
| Mar 15 | Oficina luminosa | `7ffa0441086b94b3114012c5ab695049` | `bd34af4644c90d39a7586275151dc89f` |
| Mié 16 | Cafetería | `0a78ca882f162b32b4b038fcbed080d1` | `b1822ad1810f74e49a6e388ed0f3cbad` |
| Jue 17 | Oficina de noche, blazer morado | `c3ff24056a9dee48c441b19f859b2e9d` | `61f81d9933798085eeaebadf84004d18` |
| Vie 18 | Azotea al atardecer | `29cc81b118e0db1a568356db015a9142` | `7d1c8b4d3574bc53c17d6885977ad1bf` |

**Otros entregables:**
- Fotos de perfil morado A y B: `/home/user/perfil_cristina/` (enviadas a Inma).
- Calendario HTML publicado como artifact: https://claude.ai/artifact/FaFeu8jdDTTzEGBsKtBqVE (slug `76048422-24d7-480e-88cb-fc5a10c5f8a5`). Lo sustituye la app.
- Vídeos locales de la semana 1: `/home/user/videos_cristina/01…06_*.mp4`. Son efímeros; los originales están en HeyGen.

---

## 6. Problemas resueltos y errores conocidos

### Resueltos (no repetir)
- **Vídeo con el gemelo digital de Inma** → Inma lo rechazó con fuerza. Se borró el vídeo de HeyGen y las copias locales. Regla 1.
- **El primer vídeo de Cristina decía «Me ha creado Inma»** → se borró y se regeneró sin esa frase. Regla 2.
- **La imagen de Cristina que pegó Inma era de baja resolución (414×737)** → se reescaló 4× con HeyGen.
- **El proxy bloqueaba las descargas de HeyGen** → Inma aprobó añadir `files2.heygen.ai` y `resource2.heygen.ai` a la lista de hosts permitidos del entorno Default.
- **Whisper / huggingface bloqueados** → la transcripción local no es posible. Usar los guiones conocidos o el SRT de HeyGen.
- **El cron aceptaba `Bearer undefined` si faltaba `CRON_SECRET`** → corregido: exige que el secreto exista.
- **Inma no quería mezclar escenas en un vídeo** → una escena por vídeo y por día. Regla 5.
- **Inma no quería edición** → no usar el script de montaje con ffmpeg/ASS (`make_reel.py` en el scratchpad; descartado).

### Pendientes o riesgos conocidos
- **La integración con HeyGen no está probada.** La documentación (developers.heygen.com, docs.heygen.com) estaba bloqueada por el proxy, así que el cuerpo de `v2/video/generate` con `talking_photo` se escribió de memoria. Verificar con la primera clave real.
  - Los vídeos hechos por MCP (con `motionPrompt` y un motor tipo Avatar IV) pueden verse **mejor** que los del endpoint estándar `talking_photo`.
  - Si Inma nota la diferencia, buscar en la documentación de HeyGen el parámetro o endpoint de Avatar IV (posible `use_avatar_iv_model` u otro endpoint) y ajustarlo en `lib/heygen.ts`.
- **Claude no está probado en real** (falta `ANTHROPIC_API_KEY`). El código compila contra el SDK 1.18.0 (`client.beta.messages.parse`, `betaZodOutputFormat`, `fallbacks: "default"`).
- **Meta no está probado.** Faltan la app de desarrollador, la cuenta profesional de Instagram vinculada a la página y los tokens. Verificar que `META_GRAPH_VERSION` siga vigente.
- **Créditos de la API de HeyGen**: pueden ir aparte del plan Creator; confirmar.
- **Cron en el plan Hobby: una vez al día.** Los posts aprobados con hora anterior a las 19:00 se publican a las 19:00. En invierno 18:00 UTC son las 19:00 de Madrid; en verano son las 20:00. Con Vercel Pro: `0 * * * *`.
- **`refreshVideo`** descarga el MP4 completo en memoria para subirlo a Blob. Con vídeos de 13–20 s no hay problema; con vídeos largos podría superar los límites de la función.
- **La semana 1 importada** queda en estado `generando` hasta que el sondeo o el cron llame a HeyGen. Necesita `HEYGEN_API_KEY` válida y que esos vídeos sigan existiendo en la cuenta.
- **Semana 2** sin textos de post y sin importar en la app.
- **Sin tests automatizados.** Solo typecheck, build y la prueba manual de rutas.

---

## 7. Próximos pasos (roadmap inmediato, en orden)

1. **Desplegar en Vercel** (lo hace Inma, con guía):
   1. Add New → Project → importar `inmaapl/kairo-labs` → **Root Directory `studio-clones`** → Deploy.
   2. Storage → conectar **Upstash Redis** y **Blob**.
   3. Settings → Environment Variables: `APP_PASSWORD`, `SESSION_SECRET`, `CRON_SECRET`, `ANTHROPIC_API_KEY`, `HEYGEN_API_KEY`.
   4. Redeploy.
2. **Revisar el despliegue** cuando Inma pase la URL: login, «Importar semana 1 de Cristina» y comprobar que los 6 vídeos pasan a «Vídeo listo» con su URL de Blob.
3. **Probar «Generar semana»** con un clon (Cristina) y pocos días. Revisar la calidad de los guiones y ajustar el system prompt si hace falta.
4. **Probar «Generar vídeo»** con un guion corto (con su confirmación, porque gasta créditos). Comparar la calidad con los vídeos del MCP; si es peor, adaptar `lib/heygen.ts` al modo Avatar IV o motion.
5. **Configurar Meta** (con Inma):
   1. Instagram @clubclonia como cuenta profesional, vinculada a una página de Facebook de Studio Clones / Kairo Labs.
   2. Crear una app de tipo Empresa en developers.facebook.com, con la Instagram Graph API y Facebook Login for Business.
   3. Permisos: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`.
   4. Token de página de larga duración, `META_PAGE_ID` y `META_IG_USER_ID` (`/{page-id}?fields=instagram_business_account`).
   5. Añadirlos en Vercel.
6. **Primera publicación real**: el día 1 (Mar 8 dic, 19:30), solo con el «sí» explícito de Inma. Fijarlo arriba del perfil.
7. **Perfil (lo hace Inma)**: foto A o B, nombre y biografía de Studio Clones / Kairo Labs, etiqueta de IA y archivar las 2 publicaciones antiguas.
8. **Semana 2**: conseguir los guiones de la conversación de la agencia, escribir los textos y decidir si se importan a la app (requeriría ampliar el seed o un import por `heygenVideoId`).
9. **Nuevos clones**: cuando Inma los defina, crear en HeyGen su cara (photo avatar), sus looks (`create_look_remix`) y su voz (`design_voice`). Darle los IDs para la pestaña Clones. Nunca usar su gemelo digital.
10. Opcional: subir a Vercel Pro para el cron horario; añadir métricas (retención a 3 s, guardados, comentarios con palabra clave) leyendo los insights de la API de Instagram.
