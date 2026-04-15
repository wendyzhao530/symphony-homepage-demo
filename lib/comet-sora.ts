/**
 * CometAPI Sora video — https://apidoc.cometapi.com/video/sora/official/create
 * POST {baseUrl}/videos — multipart/form-data
 */

export function wantsVideoGeneration(userText: string): boolean {
  const t = userText.trim().toLowerCase();
  return /\bgenerate\s+(a\s+)?video\b/.test(t) || t.includes("generate a video");
}

/** Use text after the trigger phrase as the Sora prompt, or a sensible default. */
export function buildSoraPrompt(userText: string): string {
  const stripped = userText.replace(/^\s*generate\s+(a\s+)?video[.!\s,:;-]*/i, "").trim();
  return (
    stripped ||
    "A cinematic short clip with smooth camera motion, natural lighting, and clear subject focus."
  );
}

type ApiMsg = { role?: string; content?: unknown };

/** Last user message as plain text (chat completions shape). */
export function getLastUserText(messages: ApiMsg[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user" || m.content == null) continue;
    const c = m.content;
    if (typeof c === "string") return c;
    if (Array.isArray(c)) {
      return c
        .filter((p): p is { type: string; text?: string } => p && typeof p === "object")
        .map((p) => {
          if (p.type === "text" && typeof p.text === "string") return p.text;
          return "";
        })
        .join(" ")
        .trim();
    }
  }
  return "";
}

export type SoraCreateResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; error: string; status: number };

export async function createCometSoraVideo(opts: {
  apiKey: string;
  baseUrl: string;
  prompt: string;
  model?: string;
  seconds?: string;
  size?: string;
}): Promise<SoraCreateResult> {
  const base = opts.baseUrl.replace(/\/$/, "");
  const url = `${base}/videos`;

  const form = new FormData();
  form.append("prompt", opts.prompt);
  form.append("model", opts.model ?? "sora-2");
  form.append("seconds", opts.seconds ?? "4");
  form.append("size", opts.size ?? "720x1280");

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${opts.apiKey}` },
    body: form,
  });

  const text = await res.text();
  if (!res.ok) {
    return { ok: false, error: text || res.statusText, status: res.status };
  }
  try {
    return { ok: true, data: JSON.parse(text) as Record<string, unknown> };
  } catch {
    return { ok: false, error: text || "Invalid JSON from CometAPI", status: 502 };
  }
}

/** Minimal OpenAI-style SSE stream so the existing chat client keeps working. */
export function streamAssistantTextAsSse(assistantText: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const payload = `data: ${JSON.stringify({
    choices: [{ delta: { content: assistantText } }],
  })}\n\ndata: [DONE]\n\n`;
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(payload));
      controller.close();
    },
  });
}
