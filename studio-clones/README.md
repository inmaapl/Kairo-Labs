# Kairo Labs · Studio Clones

App privada de Kairo Labs para gestionar el perfil de Instagram de Studio Clones (@clubclonia),
donde presentan clones creados con IA. Cristina es el primero; se añaden más desde la pestaña **Clones**.

- **Calendario** por semanas, con el estado de cada reel.
- **Generar semana**: Claude escribe guiones y textos del post.
- **Clones**: cada clon tiene su personalidad, su voz de HeyGen y sus looks.
- **Generar vídeo**: HeyGen crea el vídeo con el look elegido y la voz del clon (solo sincronización labial).
- **Publicar**: Reel en Instagram y vídeo en la página de Facebook con la API de Meta.
  Nada se publica solo salvo lo que marques como **Aprobado**; el cron lo sube cuando llega su hora.

## Puesta en marcha en Vercel

1. Importa este repositorio en Vercel (Add New → Project).
2. En el proyecto: **Storage** → conecta **Upstash Redis** y **Blob**. Las variables `KV_REST_API_*` y `BLOB_READ_WRITE_TOKEN` se crean solas.
3. En **Settings → Environment Variables** añade las de `.env.example`:
   `APP_PASSWORD`, `SESSION_SECRET`, `ANTHROPIC_API_KEY`, `HEYGEN_API_KEY`, `META_PAGE_ACCESS_TOKEN`, `META_IG_USER_ID`, `META_PAGE_ID`, `CRON_SECRET`.
4. Vuelve a desplegar. Entra con tu contraseña y pulsa **Importar semana 1 de Cristina**.

## Meta (Instagram + Facebook)

1. El Instagram de Studio Clones como **cuenta profesional** (creador o empresa) y vinculada a una **página de Facebook**.
2. developers.facebook.com → Crear app (tipo Empresa) → añadir **Instagram Graph API** y **Facebook Login for Business**.
3. Permisos: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`.
4. Con el Explorador de la API Graph saca un **token de página de larga duración**, el id de la página y el id de la cuenta de Instagram (`/{page-id}?fields=instagram_business_account`).

## Cron

`vercel.json` ejecuta `/api/cron` una vez al día a las 18:00 UTC (19:00 en Madrid en invierno), que es lo que permite el plan gratuito.
Con Vercel Pro puedes ponerlo cada hora (`0 * * * *`) para respetar las horas exactas.

## Local

```bash
cp .env.example .env.local   # y rellénalo
npm install
npm run dev
```
