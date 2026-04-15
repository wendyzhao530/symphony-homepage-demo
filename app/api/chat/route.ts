import { NextRequest, NextResponse } from "next/server";
import {
  buildSoraPrompt,
  createCometSoraVideo,
  getLastUserText,
  streamAssistantTextAsSse,
  wantsVideoGeneration,
} from "@/lib/comet-sora";

const SSE_HEADERS = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache",
  "X-Accel-Buffering": "no",
} as const;

const MOCK_RESPONSES = [
  "Great idea! Here's what I'd suggest for your TikTok ad:\n\n1. **Hook** (0–2s): Start with a bold visual or question that stops the scroll\n2. **Product showcase** (2–6s): Show the product in action with dynamic cuts\n3. **Social proof** (6–8s): Add a quick testimonial or stat\n4. **CTA** (8–10s): End with a clear call-to-action\n\nWant me to generate a video based on this structure?",
  "I've analyzed top-performing TikTok ads in this category. Here are the key trends:\n\n• **UGC-style content** outperforms polished ads by 2.3x\n• **Vertical 9:16 format** is essential for TikTok\n• **First 2 seconds** determine 80% of watch-through rate\n• **Music/sound** drives 65% higher engagement\n\nShall I create a draft using these insights?",
  "Based on your description, I recommend the following ad concept:\n\n**Format:** 15-second vertical video\n**Style:** Fast-paced product showcase with trending audio\n**Structure:**\n- Opening hook with text overlay\n- 3 quick product angles\n- User reaction / testimonial clip\n- End card with offer + CTA\n\nI can generate this video for you — just say \"generate a video\" with your product details!",
  "Here are 3 creative directions for your campaign:\n\n🎯 **Option A — Trend Rider**: Leverage the current viral sound to showcase your product naturally\n🎯 **Option B — Problem/Solution**: Open with a relatable pain point, reveal your product as the fix\n🎯 **Option C — Behind the Scenes**: Show the making process for authenticity\n\nWhich direction resonates most with your brand?",
];

function getMockResponse(userText: string): string {
  const hash = userText.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return MOCK_RESPONSES[hash % MOCK_RESPONSES.length];
}

function streamMockResponse(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const words = text.split(" ");
  return new ReadableStream({
    async start(controller) {
      for (let i = 0; i < words.length; i++) {
        const chunk = (i === 0 ? "" : " ") + words[i];
        const payload = `data: ${JSON.stringify({
          choices: [{ delta: { content: chunk } }],
        })}\n\n`;
        controller.enqueue(encoder.encode(payload));
        await new Promise((r) => setTimeout(r, 30 + Math.random() * 40));
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.COMET_API_KEY ?? process.env.COMETAPI_KEY;
  const baseUrl = process.env.COMET_API_BASE ?? "https://api.cometapi.com/v1";
  const chatModel = process.env.COMET_MODEL ?? "gpt-4.1";

  const body = await req.json();
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastUserText = getLastUserText(messages);

  if (!apiKey) {
    const mock = getMockResponse(lastUserText ?? "hello");
    return new NextResponse(streamMockResponse(mock), { headers: SSE_HEADERS });
  }

  if (lastUserText && wantsVideoGeneration(lastUserText)) {
    const soraPrompt = buildSoraPrompt(lastUserText);
    const soraModel = process.env.COMET_SORA_MODEL ?? "sora-2";

    const videoResult = await createCometSoraVideo({
      apiKey,
      baseUrl,
      prompt: soraPrompt,
      model: soraModel,
      seconds: process.env.COMET_SORA_SECONDS ?? "4",
      size: process.env.COMET_SORA_SIZE ?? "720x1280",
    });

    if (!videoResult.ok) {
      return NextResponse.json(
        { error: `Sora / CometAPI: ${videoResult.error}` },
        { status: videoResult.status }
      );
    }

    const d = videoResult.data;
    const id = typeof d.id === "string" ? d.id : "unknown";
    const status = typeof d.status === "string" ? d.status : "queued";
    const model = typeof d.model === "string" ? d.model : soraModel;
    const progress = typeof d.progress === "number" ? d.progress : 0;

    const reply =
      `Started **Sora** video generation (CometAPI).\n\n` +
      `• Job ID: \`${id}\`\n` +
      `• Status: **${status}** (progress ${progress}%)\n` +
      `• Model: ${model}\n` +
      `• Prompt used: ${soraPrompt.slice(0, 200)}${soraPrompt.length > 200 ? "…" : ""}\n\n` +
      `Generation is asynchronous and often takes several minutes. ` +
      `Poll \`GET ${baseUrl.replace(/\/$/, "")}/videos/${id}\` for updates, then fetch content per CometAPI docs.`;

    return new NextResponse(streamAssistantTextAsSse(reply), { headers: SSE_HEADERS });
  }

  const upstream = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: chatModel, messages, stream: true }),
  });

  if (!upstream.ok) {
    const text = await upstream.text();
    return NextResponse.json({ error: text }, { status: upstream.status });
  }

  return new NextResponse(upstream.body, {
    headers: SSE_HEADERS,
  });
}
