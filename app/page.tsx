"use client";

import PromptBox from "@/components/PromptBox";
import QuickActions from "@/components/QuickActions";
import AITools from "@/components/AITools";
import ContentGrid from "@/components/ContentGrid";
import CreativeAgent from "@/components/CreativeAgent";
import { useHomeChat } from "@/components/HomeShell";

export default function HomePage() {
  const { chatSession, setChatSession } = useHomeChat();

  if (chatSession) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <CreativeAgent
          key={chatSession.nonce}
          initialMessage={chatSession.initialMessage}
          initialImages={chatSession.initialImages}
          autoStart={chatSession.autoStart}
          onNewChat={() => setChatSession(null)}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-12 overflow-y-auto">
      <section
        className="flex flex-col items-center gap-5 px-6"
        style={{ paddingTop: "126px", paddingBottom: "40px" }}
      >
        <h1
          className="text-center"
          style={{
            fontSize: "32px",
            lineHeight: "40px",
            color: "var(--color-neutral-high-on-surface)",
            maxWidth: "772px",
            fontWeight: 500,
            fontFamily: '"TikTok Sans Display", system-ui, sans-serif',
          }}
        >
          Generate ads with top TikTok trends and templates
        </h1>

        <div className="w-full" style={{ maxWidth: "750px" }}>
          <PromptBox
            onSubmit={(payload) =>
              setChatSession({
                initialMessage: payload.text,
                initialImages: payload.images,
                autoStart: true,
                nonce: Date.now(),
              })
            }
          />
        </div>

        <div className="w-full" style={{ maxWidth: "750px" }}>
          <QuickActions />
        </div>
      </section>

      <div>
        <AITools />
      </div>

      <ContentGrid />
    </div>
  );
}
