import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/generate/status?id=<jobId>
 * Proxies to CometAPI GET /videos/{id} to poll video generation status.
 * Returns the raw CometAPI response so the client can inspect status + URL.
 */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
  }

  const apiKey = process.env.COMET_API_KEY ?? process.env.COMETAPI_KEY;
  const baseUrl = (process.env.COMET_API_BASE ?? "https://api.cometapi.com/v1").replace(/\/$/, "");

  if (!apiKey) {
    return NextResponse.json({
      id,
      status: "completed",
      url: "/mini-app_tiles/creative_agent_video.mp4",
    });
  }

  const res = await fetch(`${baseUrl}/videos/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: "no-store",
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
