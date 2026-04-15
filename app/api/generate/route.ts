import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/generate
 * Body: { prompt: string; images?: string[] }
 * Always uses Sora 2 at 9:16 vertical (720×1280).
 * Passes up to 1 base64 data URL image as a reference for image-to-video.
 */
export async function POST(req: NextRequest) {
  const apiKey = process.env.COMET_API_KEY ?? process.env.COMETAPI_KEY;
  const baseUrl = (process.env.COMET_API_BASE ?? "https://api.cometapi.com/v1").replace(/\/$/, "");

  if (!apiKey) {
    return NextResponse.json({
      id: `mock-${Date.now()}`,
      status: "completed",
      url: "/mini-app_tiles/creative_agent_video.mp4",
    });
  }

  let body: { prompt?: string; images?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
  }

  const form = new FormData();
  form.append("prompt", prompt);
  form.append("model", process.env.COMET_SORA_MODEL ?? "sora-2");
  form.append("seconds", process.env.COMET_SORA_SECONDS ?? "4");
  // Always TikTok vertical 9:16
  form.append("size", "720x1280");

  // Attach first image as reference for image-to-video generation
  const images = Array.isArray(body.images) ? body.images : [];
  const firstImage = images.find((u) => typeof u === "string" && u.startsWith("data:"));
  if (firstImage) {
    try {
      const [header, b64] = firstImage.split(",");
      const mime = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
      const buf = Buffer.from(b64, "base64");
      form.append("image", new Blob([buf], { type: mime }), "reference.jpg");
    } catch {
      // Skip bad image silently
    }
  }

  const res = await fetch(`${baseUrl}/videos`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  const text = await res.text();
  if (!res.ok) {
    return NextResponse.json({ error: text || res.statusText }, { status: res.status });
  }
  try {
    return NextResponse.json(JSON.parse(text));
  } catch {
    return NextResponse.json({ error: "Invalid JSON from upstream API" }, { status: 502 });
  }
}
