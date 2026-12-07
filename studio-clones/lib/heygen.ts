const API = "https://api.heygen.com";

function headers() {
  return { "X-Api-Key": process.env.HEYGEN_API_KEY ?? "", "Content-Type": "application/json" };
}

/** Crea un vídeo vertical con un look (talking photo) y una voz. Devuelve el video_id. */
export async function createVideo(lookId: string, voiceId: string, script: string): Promise<string> {
  const res = await fetch(`${API}/v2/video/generate`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      video_inputs: [
        {
          character: { type: "talking_photo", talking_photo_id: lookId },
          voice: {
            type: "text",
            input_text: script,
            voice_id: voiceId,
          },
        },
      ],
      dimension: { width: 1080, height: 1920 },
    }),
  });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(`HeyGen: ${JSON.stringify(json.error ?? json)}`);
  return json.data.video_id as string;
}

export type HeygenStatus = { status: string; videoUrl?: string; error?: string };

export async function videoStatus(videoId: string): Promise<HeygenStatus> {
  const res = await fetch(`${API}/v1/video_status.get?video_id=${encodeURIComponent(videoId)}`, {
    headers: headers(),
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`HeyGen: ${JSON.stringify(json)}`);
  const d = json.data ?? {};
  return { status: d.status, videoUrl: d.video_url, error: d.error ? JSON.stringify(d.error) : undefined };
}
