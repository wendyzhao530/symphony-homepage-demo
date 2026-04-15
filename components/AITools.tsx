"use client";

import { useRef } from "react";

const TOOLS = [
  {
    id: "creative-agent",
    name: "Creative agent",
    description: "Generate TikTok-ready ads inspired by leading trends.",
    video: "/mini-app_tiles/creative_agent_video.mp4",
  },
  {
    id: "video-gen",
    name: "Video generation",
    description: "Generate images and videos using your assets, or start from scratch with text.",
    video: "/mini-app_tiles/i2v_video-generation.mp4",
  },
  {
    id: "voiceover",
    name: "Voiceover avatar",
    description: "Bring your script to life with a real-sounding narrator.",
    video: "/mini-app_tiles/voiceover_avatar.mp4",
  },
  {
    id: "remix",
    name: "Remix videos",
    description: "Instantly combine video clips into full ads with scripts and music.",
    video: "/mini-app_tiles/remix_video_bg.mp4",
  },
  {
    id: "product-avatar",
    name: "Product avatar",
    description: "Showcase your clothing or product with an avatar.",
    video: "/mini-app_tiles/product_avatar.mp4",
  },
  {
    id: "translate-dub",
    name: "Translate & dub",
    description: "Expand your ad's reach, and scale to TikTok's global audiences.",
    video: "/mini-app_tiles/dubbing.mp4",
  },
  {
    id: "video-editor",
    name: "Video editor",
    description: "Make your ads pop with TikTok's video editor.",
    video: "/mini-app_tiles/video_editor.mp4",
  },
];

function ToolCard({ tool }: { tool: typeof TOOLS[number] }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    videoRef.current?.play();
  };
  const handleMouseLeave = () => {
    const v = videoRef.current;
    if (v) { v.pause(); v.currentTime = 0; }
  };

  return (
    <button
      type="button"
      className="shrink-0 flex flex-col items-start cursor-pointer"
      style={{ width: "256px", textAlign: "left" }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video area — 171px tall, rounded-[16px], inset shadow */}
      <div
        className="relative shrink-0 w-full overflow-hidden rounded-[16px] bg-[var(--color-neutral-surface2)]"
        style={{ height: "171px" }}
      >
        <video
          ref={videoRef}
          src={tool.video}
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover rounded-[16px]"
        />
        {/* Inset shadow overlay */}
        <div
          className="absolute inset-0 rounded-[16px] pointer-events-none"
          style={{ boxShadow: "inset 0px 2.265px 9.059px 0px rgba(79,80,97,0.04)" }}
        />
      </div>

      {/* Copy — ks/text/title/Md: 16px Medium; ks/text/label/Sm: 12px Regular */}
      <div
        className="flex flex-col items-start w-full"
        style={{ gap: "4.529px", padding: "8px" }}
      >
        <p
          className="font-medium w-full"
          style={{
            fontSize: "16px",
            lineHeight: "24px",
            color: "var(--color-neutral-high-on-surface)",
            letterSpacing: "0.03px",
          }}
        >
          {tool.name}
        </p>
        <p
          style={{
            fontSize: "12px",
            lineHeight: "16px",
            color: "var(--color-neutral-on-surface)",
            letterSpacing: "0.16px",
          }}
        >
          {tool.description}
        </p>
      </div>
    </button>
  );
}

export default function AITools() {
  return (
    <section className="px-6">
      {/* ks/text/headline/Sm: 20px Medium */}
      <h2
        className="font-medium mb-4"
        style={{
          fontSize: "20px",
          lineHeight: "28px",
          color: "var(--color-neutral-high-on-surface)",
          fontFamily: '"TikTok Sans Display", system-ui, sans-serif',
        }}
      >
        Or start with Symphony&apos;s AI tools
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {TOOLS.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
