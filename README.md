# Symphony Creative Studio

A Next.js starter template that recreates TikTok's Symphony Creative Studio UI — with a chat assistant, AI video generation, and a fully interactive home feed.

Built with **Next.js 16 · React 19 · Tailwind CSS v4 · TypeScript**.

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and add your API key:

```
COMET_API_KEY=your_api_key_here
```

The app uses [CometAPI](https://cometapi.com) as its OpenAI-compatible backend for both chat (`gpt-4.1`) and video generation (`sora-2`). You can swap in any OpenAI-compatible provider by changing `COMET_API_BASE` and `COMET_MODEL`.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `COMET_API_KEY` | ✅ | — | API key for your OpenAI-compatible provider |
| `COMET_API_BASE` | | `https://api.cometapi.com/v1` | Base URL for chat + video API |
| `COMET_MODEL` | | `gpt-4.1` | Chat completion model |
| `COMET_SORA_MODEL` | | `sora-2` | Video generation model |
| `COMET_SORA_SECONDS` | | `4` | Video clip length in seconds |

---

## Connecting other services

This template ships with no database or auth layer — it's intentionally minimal. You can add:

- **Vercel** — deploy with zero config (`vercel deploy`); add env vars in the dashboard
- **Supabase** — add auth + storage for saved generations and user history
- **Cloudflare R2 / S3** — store generated video files persistently

---

## Project structure

```
app/
  page.tsx              # Home page (prompt box, quick actions, content feed)
  layout.tsx            # Root layout (TopNav + SideNav)
  api/
    chat/route.ts       # Streaming chat completions proxy
    generate/route.ts   # Video generation proxy (Sora)
    generate/status/    # Video job status polling
components/
  CreativeAgent.tsx     # Full-page chat + video generation view
  PromptBox.tsx         # Main prompt input with model/mode pickers
  TopNav.tsx / SideNav.tsx
  AITools.tsx / ContentGrid.tsx / QuickActions.tsx
lib/
  comet-sora.ts         # Video generation helpers
public/
  fonts/                # TikTok Sans (local, not served from Google Fonts)
  mini-app_tiles/       # Demo video assets
```
