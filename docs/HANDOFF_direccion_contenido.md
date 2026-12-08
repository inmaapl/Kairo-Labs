# Documento de transferencia de contexto · Kairo Labs / Viralix / Cristina

> Generado el 2026-12-07 al final de la sesión «Agencia · Inma Perdomo» (Claude Code, entorno en la nube «viralix»).
> Usuaria: **Inma Perdomo** (fundadora, autónoma, España). Idioma de trabajo: **español**, tono cercano. Claude actúa como «director» de la agencia.

---

## 1. Objetivo general del proyecto

| Nivel | Nombre | Qué es | Visible al público |
|---|---|---|---|
| Empresa | **Kairo Labs** | Agencia de software e IA de Inma (autónoma, presupuesto < 1.000 €). Factura y firma contratos. | **No todavía** (no se dice que es una agencia) |
| Producto 1 | **Viralix** | SaaS propio de Inma (`https://viralix-beta.vercel.app`): crea vídeos con la cara y la voz del cliente (clon/gemelo de IA). | No todavía (se lanzará en 2–3 meses) |
| Productos futuros | Chatbot/agente de llamadas, app de hostelería tipo camarero, sistema de puntos de fidelización | Ideas, no empezadas | No |
| Cuenta pública | Instagram + página de Facebook (hoy @clubclonia / página «Viralix») | Cuenta de **contenido de valor** sobre crear contenido con IA sin grabarse, presentada por **clones de IA** (Cristina es la primera) | Sí |

**Estrategia acordada (embudo):**
1. **Fase 1 (semanas 1–8):** vídeos de curiosidad, entretenimiento y valor (tutoriales, trucos, noticias de IA, antes/después) ligados temáticamente a Viralix (crear contenido sin grabarte), **sin vender**. Captar contactos con «Comenta PALABRA» → mensaje privado.
2. **Fase 2 (mes 2–3):** lanzar una **comunidad en Skool** (modelo de referencia: AIDentity, 9 $/mes). Recomendado: parte gratuita primero. Skool: Hobby 9 $/mes + 10 % comisión; Pro 99 $/mes + 2,9 % (fuentes secundarias, verificar antes de contratar).
3. **Fase 3:** presentar Viralix dentro de la comunidad («la herramienta que uso yo»).

**Perfil de referencia que Inma quiere imitar (formato, no copia):** `@neonai.studio` (David Felani): gemelo de IA hiperrealista, bio «Perfil generado con IA», vídeos de 12–20 s con gancho de dolor → tarjetas UI animadas → solución → prueba → «Comenta PALABRA», mismo personaje/estética, 3–7 vídeos/semana, enlace a diagnóstico.

**Público objetivo:** mundial (habla hispana primero): emprendedores, negocios, marcas personales que saben que el vídeo funciona pero no tienen tiempo de grabar/editar.

---

## 2. Stack tecnológico y entorno

### Entorno de ejecución
- Contenedor en la nube de Claude Code. Entorno **«viralix»** (`env_01Gsfm46cfDW31SytLjdm7eb`), red **limitada**.
- Hosts permitidos: `viralix-beta.vercel.app`, `huggingface.co`, `cas-bridge.xethub.hf.co`, `cdn-lfs.hf.co`, `files2.heygen.ai`, `resource2.heygen.ai`, `www.tmdn.org`, `euipo.europa.eu`, `consultas2.oepm.es`, `consultas.oepm.es`, `api.pexels.com`, `videos.pexels.com`, `images.pexels.com`, `www.pexels.com` + gestores de paquetes + servidores MCP.
- **Secretos de red (inyectados por el proxy, nunca impresos):**
  - `graph.facebook.com` → cabecera `Authorization` («Token página Viralix (no caduca)»).
  - `viralix-beta.vercel.app` → cabecera `Authorization: Bearer vx_live_…` (clave API Viralix «Claude»).
- **Hosts bloqueados que ya fallaron:** `export-download.canva.com`, `media.canva.com`, `*.fbcdn.net`, `www.skool.com`, `pixabay.com`, `mixkit.co`, `cas-server.xethub.hf.co` (impide descargar modelos de Whisper).
- Herramientas locales: **Playwright + Chromium** (`require('playwright')`), **ffmpeg/ffprobe**, **Python 3.13 + numpy** (sin scipy), Node. `faster-whisper` instalado pero sin modelo (descarga bloqueada).

### Conectores MCP usados
| Conector | Cuenta | Uso |
|---|---|---|
| **HeyGen** | sistemaviralix@gmail.com · plan Creator · ~1.000 créditos (se renuevan 2026-12-18) | Imágenes (modelo `nano-banana-2`, 3 créditos/imagen), TTS (`create_speech`), clonación de voz, sincronización labial (`create_video_from_image`, motor Avatar 6 Turbo), B-roll (`text_to_video`), alojamiento público de archivos (asset upload) |
| **Canva** | sistemaviralix@gmail.com | Carruseles y plantillas («CARRUSEL 2», «VIDEO 1»); generador de vídeo (`create-video`, solo motor `h3max` en el plan actual) |
| **Vercel** | — | Consultar disponibilidad de dominios (`get_bulk_availability`); futura web app |
| **Claude Docs / Artifacts** | — | Dossier, centro de mando (dashboard con base de datos) |
| Google Drive, Gmail, Make (solo lectura), Wix | — | Puntual |

### APIs
- **Meta Graph API v21.0** (token de página inyectado):
  - Página Facebook: `1528872116974029` (nombre aún «Viralix»).
  - Instagram Business: `17841473159585506` (usuario actual `clubclonia`).
- **API de Viralix** (`https://viralix-beta.vercel.app/api/v1`, Bearer):
  - `GET /proyectos` → proyecto `mxdil1avv2u3pd` («Clubclonia»).
  - `GET /proyectos/{id}/identidades` (hoy vacío; identidades solo se crean desde la app con permiso confirmado).
  - `POST /proyectos/{id}/videos` `{titulo, guion, identidadId}` + cabecera opcional `Idempotency-Key`.
  - `GET /proyectos/{id}/videos/{videoId}` → estado y enlace (caduca a los 60 min).
  - Límites: 10 claves activas, 60 peticiones/min, 30 vídeos/hora. **Solo acepta texto, no audio.**

---

## 3. Arquitectura y estructura de archivos

### Artefactos (claude.ai)
| Artefacto | URL | Contenido |
|---|---|---|
| Centro de mando (dashboard) | https://claude.ai/artifact/1tP4TQEFVLM54seiUFZdHg | Oficina de agentes, tareas, seguidores, diario y **calendario de contenidos** (BD `data/kairo/contenidos`) |
| Identidad de marca Kairo Labs | https://claude.ai/artifact/DG4PfTHqLnNneBuruDeWZi | Logo «K con chispa», colores, tipografía |
| Dossier | https://claude.ai/artifact/UpKKf2ZQv4tWPk28MPV8RK | 11 secciones (Kairo, Viralix, legal, finanzas…). **Desactualizado** desde el giro a ClonIA/Cristina |
| Plan de lanzamiento | https://claude.ai/artifact/Ff9SPm2j4wxL9yYshPGRhC | Plan original (Viralix directo), superado por la estrategia actual |

### Esquema del calendario (`data/kairo/contenidos`, un documento por publicación, id `AAAA-MM-DD-xxx`)
```json
{
  "fecha": "2026-12-08", "hora": "19:30",
  "formato": "video | carrusel",
  "redes": ["Instagram", "Facebook"],
  "titulo": "…", "gancho": "…",
  "estado": "idea | en_produccion | pendiente_aprobacion | aprobado | publicado | cambios",
  "enlace": "…", "nota": "…",
  "permalink": "…", "permalink_fb": "…", "ig_media_id": "…", "publicado_el": "…"
}
```
Otros datasets del dashboard: `data/kairo/tareas` (`dept`: direccion|marketing|comercial|producto; `estado`: pendiente|en_curso|aprobacion|hecho), `data/kairo/metricas`, `data/kairo/historial`.

### Archivos locales (scratchpad de la sesión: `/tmp/claude-0/-home-user/38159735-9af2-564a-b2e1-8e84720bd0eb/scratchpad/`, **efímero**)
```
scratchpad/
├── cristina/
│   ├── cristina.png                 # foto original (414×737) de Cristina, IA
│   ├── {lun,mar,mie,jue,vie}-{a,b}.png  # 10 escenas (plano medio a / primer plano b)
│   ├── cristina-perfil.jpg          # foto de perfil 1080×1080 (blazer morado)
│   ├── clips/{L,M,X,J,V}{1,2}.mp4   # 10 clips de sincronización labial (25 fps, 1080×1920)
│   └── semana/cristina-{1..5}-*.mp4 # 5 vídeos en crudo (2 planos unidos, 30 fps, AAC 48 kHz)
├── vix/                             # mascota Vix (robot) + Reel 1 publicado
│   ├── b.png                        # Vix elegido (opción B)
│   ├── video.html, v2.html          # composiciones HTML animadas (motion graphics)
│   ├── render.js, render2.js        # render Playwright fotograma a fotograma
│   └── clonia-vix-01-v2.mp4, clonia-vix-01-ig.mp4
├── antesdespues/                    # Reel antes/después (Laia) publicado
│   ├── ad.html, render.js, words.json
│   └── clonia-antes-despues-v4.mp4
├── identidad/                       # Laia (persona IA ficticia) + muestra de voz
├── voces/                           # muestras de voces (Mireia, Hada, Fina, Catalina, Rocío, Inma clonada)
├── pub1/, pub2/                     # textos y respuestas de publicación en Meta
└── HANDOFF_Kairo_ClonIA_Cristina.md # este documento
```

### Recursos en HeyGen (persisten)
- **Voces clonadas:** «Inma Perdomo» `d4cec26d6d64404690a7fdda262f0609` · «Cristina (IA)» `e5054ec7437d448f963958dce39555c1`.
- Voz pública usada para Laia: Montserrat `1777080b7f574979875dc144b9fbf0de` (es-ES).
- Foto de Cristina como asset: `a1cdf869db484736a259bf447a42ab55`.
- En la otra sesión («Cristina - Avatar»): personaje «Cristina · Clonia» con 6 escenarios y voz «Cristina · voz natural 20 años».

---

## 4. Decisiones técnicas clave y reglas de negocio

### Reglas fijas de Inma (obligatorias)
- **No gastar dinero ni crear cuentas sin su autorización expresa.** (Vercel Pro ~20 $/mes está autorizado pero no activado: avisar antes.)
- **Nunca** escribir contraseñas, claves ni tokens ni pedir que se peguen en el chat → usar siempre el **formulario seguro** (`request_credential`).
- **No nombrar proveedores de IA en materiales de venta/cliente** de Viralix. En contenido de valor (noticias/tutoriales) sí se pueden nombrar herramientas (ej. «¿Claude ha editado esto?»).
- **No prometer «cero errores» ni «ilimitado».**
- Citar fuentes; separar **COMPROBADO** de **ESTIMADO**.
- **No tocar el código de Viralix** desde esta sesión (solo usarlo como usuaria/API).
- **Nada se publica sin su «sí».**
- **Consentimiento escrito** para usar la cara/voz de cualquier persona real. Cristina, Laia y Vix son ficticias/IA (confirmado por Inma para Cristina).
- **Inma no quiere aparecer** en el contenido. Sí usa su voz clonada si quiere.
- **Etiqueta «Creado con IA»** en todo contenido realista: desde 2026-12-02 Meta deja de recomendar contenido realista con IA sin etiquetar (fuentes secundarias: Thurrott, Kompozy, Shattered, AI Lookout). La etiqueta **no se puede poner por API** → la activa Inma en la app.
- **No usar iStock sin licencia** ni quitar marcas de agua. Stock gratuito: Pexels/Pixabay (Pexels pausó claves API nuevas).
- **No decir todavía que es una agencia** ni vender en el perfil. Primero contenido y comunidad.

### Decisiones de marca
- **Arquitectura:** empresa Kairo Labs (invisible) → cuenta pública de clones de IA (Cristina + futuros clones) → Viralix como herramienta, más adelante. Productos para negocios (futuro) con apellido «Kairo».
- **Identidad visual de la cuenta: MORADO** (`#7357d8`, lila `#bba8f7`, oscuro `#17181d`; acento lima `#c6f36b` heredado), **textos clave en grande**, subtítulos palabra por palabra, tipografía gruesa (Space Grotesk; Anton/Instrument Serif en el formato antes/después).
- **Formato de vídeo:** gancho fuerte (0–2 s) + motion graphics + cortes cada 1,5–3 s + escenas alternadas + música original + efectos (whoosh/pop/boom) + «Comenta PALABRA». Volumen final ≈ −11,5 dB medio.
- **Cristina:** cada vídeo en **un solo escenario** (distinto cada día) con **2 planos** (medio + primer plano, mismo outfit), corte directo. Inma pide **primero solo la sincronización labial en crudo**, y la edición después.

### Nombre de la cuenta (EN DECISIÓN)
- Hoy: Instagram **@clubclonia** («ClonIA · Crea contenido sin grabarte»), Facebook página **«Viralix»**.
- Ocupados: `kairo.ai`, `kairolabs`. Ocupado también `clonclub`.
- Propuesta final de Claude: **`@somoskairo`** (plural = varios clones), alternativas `kairolabs.studio`, `kairo.clones`. Inma también planteó `cristina.studio`, `kairo.studio` (dominio ocupado) y `@soykairo` (desaconsejado: parece una persona).
- Nombre visible propuesto: **«Kairo Studio · Clones de IA»**. Bio propuesta:
  ```
  Perfil generado con IA 🤖
  Somos clones digitales y te enseñamos a crear contenido sin grabarte
  Trucos, prompts y antes/después cada semana
  ```
- Dominios libres comprobados (no comprados): `kairolabs.es`, `kairolabs.studio`, `kairoclones.com`, `kairoclones.es`, `cristina.studio`, `cristinastudio.es`.

### Prompt maestro de sincronización labial (estándar para Viralix)
```
Imagen: 9:16 ≥768×1376, persona de frente mirando a cámara, BOCA CERRADA y sonrisa suave,
cabeza+hombros+torso, manos lejos de la cara, fondo liso, luz frontal suave, sin texto.
Audio (ffmpeg): highpass=f=80, afftdn=nf=-25, silenceremove inicio/fin (-40 dB),
acompressor=threshold=-20dB:ratio=3:attack=5:release=80, loudnorm=I=-13:TP=-1:LRA=7.
Generación: imagen+audio → vídeo (no texto a vídeo), 9:16, 1080p, 30 fps.
Movimiento: "Presentadora natural y cercana hablando a cámara, movimientos sutiles de cabeza,
gestos ocasionales y pequeños con la mano abierta, expresiones amables."
Salida: H.264 High 4.1 yuv420p 1080×1920 30 fps, AAC 48 kHz estéreo, 6–8 Mbps, GOP 2 s, faststart.
QA: m/b/p cierran la boca, sin dientes borrosos, identidad estable, sin cortes antes del audio.
Ética: consentimiento escrito o persona ficticia; etiqueta «Creado con IA».
```
Recomendación dada: seguir con **HeyGen como motor** de Viralix (API, voz, consentimiento, coste); un modelo propio (LatentSync/MuseTalk) exige GPU y peor calidad.

---

## 5. Estado actual (qué está hecho)

### Publicado (2026-12-07) — línea antigua, a archivar
| Reel | Instagram | Facebook |
|---|---|---|
| Vix · «Instagram castiga la IA sin etiqueta» (35 s, versión dinámica con B-roll IA) | https://www.instagram.com/reel/Dgp3NlxBsS9/ | **Borrado** |
| Laia · antes/después «Espera… ¿Claude ha editado esto?» (25 s, voz IA) | https://www.instagram.com/reel/DgqAtIVhgcv/ | **Borrado** |
- Página de Facebook **sin publicaciones** (limpia). Carrusel 0 antiguo («Hola, somos Viralix») ya no aparece.

### Cristina (personaje principal, IA)
- 10 escenas generadas con consistencia de identidad; voz clonada; 10 clips de sincronización labial; **5 vídeos en crudo** (esta sesión):
  | # | Día | Escenario / outfit | Duración | Guion |
  |---|---|---|---|---|
  | L | Lunes | Pódcast, jersey crema | 17 s | «Te voy a contar un secreto… Este vídeo no lo he grabado… Soy un gemelo de IA… Sígueme y te enseño cómo.» |
  | M | Martes | Oficina de pie, camisa blanca | 20 s | «Si tus Reels no pasan de doscientas visitas… Error uno/dos/tres… Guarda este vídeo…» |
  | X | Miércoles | Cafetería, sudadera gris | 15 s | «Antes: tres horas… Ahora: diez minutos… Comenta TIEMPO…» |
  | J | Jueves | Oficina de noche, blazer morado | 16 s | «Este es el prompt que uso… Comenta PROMPT…» |
  | V | Viernes | Azotea atardecer, chaqueta vaquera | 9 s | «¿Crees que soy real… o IA?… Comenta REAL o IA… el lunes te enseño la respuesta.» |
- **6 vídeos más en crudo** hechos en la sesión **«Cristina - Avatar»** (`session_01RgrgS1u5JxTNkZw7tfz4gL`): 1 escritorio/chaqueta negra «Hola, soy Cristina… y no existo» (18 s); 2 pódcast «avatares que dan grima… Comenta GUION» (18 s); 3 oficina con micro «esta semana empiezo a publicar» (15 s); 4 cafetería «cambia los tres primeros segundos» (15 s); 5 sofá sudadera lila «¿esto es real?» (13 s); 6 calle chaqueta de cuero «tu mejor vídeo es el que publicas» (13 s). Archivos en `/home/user/videos_cristina/` de esa sesión.

### Calendario cargado en el centro de mando (estado `en_produccion`, falta edición)
| Fecha | Hora | Vídeo |
|---|---|---|
| Mar 08/12 | 19:30 | Cristina 1 · Presentación «Hola, soy Cristina… y no existo» |
| Mié 09/12 | 19:30 | Cristina 2 · 3 errores que matan tus Reels |
| Jue 10/12 | 19:30 | Cristina 3 · «Esta semana empiezo a publicar…» |
| Vie 11/12 | 19:30 | Cristina 4 · El prompt para guiones (CTA PROMPT) |
| Sáb 12/12 | 11:00 | Cristina 5 · Tu mejor vídeo es el que publicas |
| Lun 14/12 | 19:30 | Cristina 6 · Cambia los 3 primeros segundos |
| Mar 15/12 | 19:30 | Cristina 7 · Antes vs. ahora (CTA TIEMPO) |
| Mié 16/12 | 19:30 | Cristina 8 · Avatares que no dan grima (CTA GUION) |
| Jue 17/12 | 19:30 | Cristina 9 · ¿Real o IA? (promete respuesta el lunes) |
| Lun 21/12 | 19:30 | Cristina 10 · «Este vídeo no lo he grabado» (respuesta) |
| Mar 22/12 | 19:30 | Cristina 11 · «Me preguntáis si esto es real…» |

### Otros activos
- Vix (mascota robot lila con antena lima) y foto de perfil actual de @clubclonia.
- Laia (persona IA ficticia) + vídeo de sincronización labial.
- Plantillas de respuesta a «IA» y «EDITAR» (comentario público + mensaje privado) ya redactadas.
- Guiones de la semana de Cristina (versión con valor, sin copiar al perfil de referencia).

---

## 6. Problemas resueltos y errores conocidos

### Resueltos (no repetir)
- **Instagram rechazaba Reels (error 2207076)** cuando `video_url` era la URL `source` de fbcdn. **Solución:** subir el MP4 a HeyGen (`create_asset_upload` → PUT → `complete_asset_upload`) y usar su URL pública `resource2.heygen.ai/...original.mp4` como `video_url`.
- **Flujo de publicación que funciona:**
  ```bash
  # Facebook (vídeo/reel)
  curl -X POST https://graph.facebook.com/v21.0/1528872116974029/videos \
    -F "source=@video.mp4;type=video/mp4" --form-string "description=$(cat caption.txt)" --form-string "published=true"
  # Instagram Reel
  c=$(curl -s -X POST https://graph.facebook.com/v21.0/17841473159585506/media \
    --form-string media_type=REELS --form-string "video_url=$URL_PUBLICA" \
    --form-string "caption=$(cat caption.txt)" --form-string share_to_feed=true)
  # esperar status_code=FINISHED en GET /{container}?fields=status_code,status
  curl -X POST https://graph.facebook.com/v21.0/17841473159585506/media_publish --form-string creation_id=$CID
  ```
  Codificación recomendada para IG: H.264 High 4.1, yuv420p, 30 fps, GOP 60, 6–8 Mbps, AAC 48 kHz estéreo, `-movflags +faststart`.
- **Graph API con llaves `{}`** en `fields` → usar `curl -g` o `%7B %7D`.
- **Volumen bajo de la voz:** HeyGen reduce el volumen del audio en la sincronización (≈ −17 dB). Mezclar con el audio procesado original y aplicar `alimiter=level_in=4:limit=0.97:attack=2:release=50:level=disabled` → ≈ −11,5 dB medio. `loudnorm` solo no subía suficiente.
- **Canva:** `update_fill` de fondo con otro vídeo falla («invalid duration») → usar `insert_fill` + `layer_element back`. `merge-designs` solo acepta 1 operación por llamada. `copy-design` con `page_numbers` repetidos falla. Canva `create-video` solo con `h3max` (motor avanzado requiere plan de pago); h3max: máx. 15 s, sin texto en pantalla.
- **Descargas de Canva bloqueadas** en el sandbox (export-download/media.canva.com) → no se puede postprocesar un export de Canva localmente.
- **Timings de subtítulos:** usar `withTimestamps=true` en `create_speech` (exactos). Para audio grabado por Inma (sin Whisper disponible) se estimaron con `silencedetect` + reparto por caracteres.
- **Render de vídeo:** HTML+JS con `window.render(t)` async, Playwright captura 30 fps, ffmpeg une + mezcla. Las imágenes de vídeo en el HTML se sustituyen por secuencias JPG precargadas (`img.decode()`).
- Overlays de boca/parpadeo de Vix calibrados sobre `b.png` (escala 1,40625, desplazamiento y = 330).
- **Meta no permite por API:** renombrar la página, cambiar foto/descripción (falta `pages_manage_metadata`), archivar posts de IG, ni activar la etiqueta de IA.
- `rm -f carpeta/*` lo bloquea la comprobación de seguridad: evitar borrados con comodines.

### Pendientes / conocidos
- **Clave API de Viralix `vx_live_…` quedó escrita en el chat** → Inma debe revocarla, crear otra y meterla por el formulario seguro.
- Las URL firmadas de HeyGen caducan (~7 días): no depender de ellas a largo plazo; los MP4 locales del scratchpad son **efímeros** (guardar en Drive o similar).
- Respuestas automáticas por DM (ManyChat) **no montadas**: hoy hay que responder a mano. La cuenta de ManyChat la tiene que crear Inma.
- Plantilla «GUION» (CTA del vídeo 8) y guía «PROMPT»/«TIEMPO» sin crear.
- Dossier y plan de lanzamiento desactualizados.
- `@viralixapp`: si se cambia el usuario de la cuenta, el nombre anterior queda libre (hoy ya es @clubclonia; reservar `viralixapp` si se quiere conservar para el lanzamiento).

---

## 7. Próximos pasos (roadmap inmediato)

1. **Cerrar el nombre de la cuenta:** Inma prueba en Instagram `somoskairo` (recomendado) → `kairolabs.studio` → `kairo.clones`; confirmar antes de pulsar «Listo». Aplicar el mismo nombre en Facebook. Nombre visible «Kairo Studio · Clones de IA» y bio propuesta (sin decir «agencia»). Foto de perfil: `cristina-perfil.jpg` (o el logo del estudio si la cuenta representa a varios clones; decidir).
2. **Inma en las apps:** archivar en Instagram los Reels de Vix y Laia; renombrar la página de Facebook (desde «Viralix»), cambiar foto, descripción y categoría («Creador de contenido digital»).
3. **Aprobación de los 11 vídeos en crudo** (revisar boca, voz y escenarios).
4. **Edición** (empezar por Cristina 1, publicación martes 08/12 19:30): identidad morada, textos clave grandes, subtítulos palabra por palabra (tiempos de `create_speech` guardados), 2–3 tarjetas UI animadas por vídeo, música original + efectos, volumen ≈ −11,5 dB, export a especificación de IG. En los vídeos **no** decir «de Kairo Labs».
5. **Publicar según calendario** tras el «sí» de Inma, con el flujo de la sección 6; actualizar cada fila del calendario (`estado`, `permalink`, `ig_media_id`, `publicado_el`). Recordar a Inma la **etiqueta de IA** en cada Reel.
6. **Preparar lo que se envía por DM:** guía PROMPT, guía TIEMPO, plantilla GUION; textos de respuesta pública + privada (dos preguntas de cualificación: «¿negocio o marca personal?», «¿qué te cuesta más: ideas, grabar o editar?»). Proponer ManyChat (Inma crea la cuenta).
7. **Medición:** al día siguiente de cada publicación, visualizaciones/alcance/seguidores (Graph API insights) y registrarlo en `data/kairo/metricas`.
8. **Siguiente tanda** (semana 23/12 en adelante): nuevos guiones de Cristina reutilizando sus escenarios; valorar un segundo clon para el «estudio».
9. **Fase 2:** diseñar la comunidad (Skool) y su nombre; actualizar el dossier con toda la nueva estructura.
10. **Pendientes de negocio:** comprar `kairolabs.es` (y valorar dominio de la cuenta) con permiso de Inma; gestoría; revisar marcas en TMview/OEPM para el nombre final; web app en Vercel (fases: calendario + publicación automática → estadísticas → clientes/ventas; Vercel Pro autorizado pero avisar antes de activarlo).
