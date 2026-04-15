"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import IconAsset from "@/components/IconAsset";
import PromptBox, { type PromptSubmitPayload } from "@/components/PromptBox";
import QuickActions from "@/components/QuickActions";

type UserMessage = {
  role: "user";
  text: string;
  images: string[];
};

type AssistantMessage = {
  role: "assistant";
  content: string;
};

type ChatMessage = UserMessage | AssistantMessage;

type VideoGenState =
  | { status: "idle" }
  | { status: "generating"; jobId: string; progress: number }
  | { status: "done"; url: string }
  | { status: "error"; message: string };

function isVideoRequest(text: string): boolean {
  return /\bgenerate\s+(a\s+)?video\b/i.test(text.trim());
}

function buildSoraPrompt(text: string): string {
  const stripped = text.replace(/^\s*generate\s+(a\s+)?video[.!\s,:;-]*/i, "").trim();
  return stripped || "A cinematic TikTok-style vertical video with smooth motion and clear subject focus.";
}

type CreativeAgentProps = {
  initialMessage: string;
  initialImages: string[];
  /** When true, send initial user message and stream. When false, empty chat (creative agent entry). */
  autoStart: boolean;
  onNewChat: () => void;
};

type ApiContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

function toApiPayload(messages: ChatMessage[]) {
  return messages.map((m) => {
    if (m.role === "assistant") {
      return { role: "assistant" as const, content: m.content };
    }
    const t = m.text.trim();
    let content: ApiContentPart[] = [];
    if (t) content.push({ type: "text", text: t });
    for (const url of m.images) {
      content.push({ type: "image_url", image_url: { url } });
    }
    if (content.length === 0) {
      content = [{ type: "text", text: "" }];
    } else if (content.every((p) => p.type === "image_url")) {
      content = [
        { type: "text", text: "The user attached image(s)." },
        ...content,
      ];
    }
    return { role: "user" as const, content };
  });
}

export default function CreativeAgent(props: CreativeAgentProps) {
  const { initialMessage, initialImages, autoStart } = props;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showLanding, setShowLanding] = useState(!autoStart);
  const [agentPanelOpen, setAgentPanelOpen] = useState(false);
  const [composerFocused, setComposerFocused] = useState(false);
  const [videoState, setVideoState] = useState<VideoGenState>({ status: "idle" });
  const bottomRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const openedFromAgentNavRef = useRef(!autoStart);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopVideoTimers = useCallback(() => {
    if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
  }, []);

  const startFakeProgress = useCallback((jobId: string) => {
    let p = 0;
    setVideoState({ status: "generating", jobId, progress: 0 });
    progressIntervalRef.current = setInterval(() => {
      p = Math.min(p + 1, 90);
      setVideoState((prev) =>
        prev.status === "generating" ? { ...prev, progress: p } : prev
      );
      if (p >= 90 && progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    }, 700);
  }, []);

  const pollStatus = useCallback((jobId: string) => {
    pollTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/generate/status?id=${encodeURIComponent(jobId)}`);
        const data = await res.json() as Record<string, unknown>;
        const videoUrl =
          (data?.url as string | undefined) ??
          (data?.video_url as string | undefined) ??
          ((data?.result_files as { url: string }[] | undefined)?.[0]?.url) ??
          ((data?.output as string[] | undefined)?.[0]);
        const status = ((data?.status as string | undefined) ?? "processing").toLowerCase();
        if (videoUrl || status === "completed" || status === "succeeded" || status === "success") {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          setVideoState({ status: "done", url: videoUrl ?? "" });
        } else if (status === "failed" || status === "error" || status === "cancelled") {
          if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
          setVideoState({ status: "error", message: (data?.error as string) ?? "Video generation failed." });
        } else {
          pollStatus(jobId);
        }
      } catch {
        pollStatus(jobId);
      }
    }, 5000);
  }, []);

  const startVideoGeneration = useCallback(async (prompt: string, images: string[]) => {
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, images }),
      });
      const data = await res.json() as Record<string, unknown>;
      if (!res.ok) {
        setVideoState({ status: "error", message: (data?.error as string) ?? "Failed to start video generation." });
        return;
      }
      const jobId =
        (data?.id as string | undefined) ??
        (data?.job_id as string | undefined) ??
        (data?.task_id as string | undefined) ?? "";
      const immediateUrl =
        (data?.url as string | undefined) ??
        (data?.video_url as string | undefined) ??
        ((data?.result_files as { url: string }[] | undefined)?.[0]?.url);
      const status = ((data?.status as string | undefined) ?? "processing").toLowerCase();
      if (immediateUrl || status === "completed" || status === "succeeded") {
        setVideoState({ status: "done", url: immediateUrl ?? "" });
      } else if (jobId) {
        startFakeProgress(jobId);
        pollStatus(jobId);
      } else {
        setVideoState({ status: "error", message: "No job ID in API response." });
      }
    } catch (e) {
      setVideoState({ status: "error", message: e instanceof Error ? e.message : "Connection error" });
    }
  }, [startFakeProgress, pollStatus]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    if (
      autoStart &&
      (initialMessage.trim() || initialImages.length > 0)
    ) {
      const userMsg: UserMessage = {
        role: "user",
        text: initialMessage,
        images: initialImages,
      };
      setMessages([userMsg]);
      setShowLanding(false);
      if (isVideoRequest(initialMessage)) {
        startVideoGeneration(buildSoraPrompt(initialMessage), initialImages);
      } else {
        streamResponse([userMsg]);
      }
    } else {
      setMessages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => stopVideoTimers(), [stopVideoTimers]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, videoState]);

  async function streamResponse(history: ChatMessage[]) {
    setIsStreaming(true);
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toApiPayload(history) }),
      });

      if (!res.ok || !res.body) {
        const err = await res.text();
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: `Error: ${err}` };
          return next;
        });
        setIsStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (!last || last.role !== "assistant") return prev;
                next[next.length - 1] = { role: "assistant", content: last.content + delta };
                return next;
              });
            }
          } catch {
            // ignore malformed chunks
          }
        }
      }
    } catch (e) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: `Connection error: ${e instanceof Error ? e.message : String(e)}`,
        };
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  const handleLandingSubmit = async (payload: PromptSubmitPayload) => {
    setShowLanding(false);
    const userMsg: UserMessage = {
      role: "user",
      text: payload.text,
      images: payload.images,
    };
    setMessages([userMsg]);
    if (isVideoRequest(payload.text)) {
      startVideoGeneration(buildSoraPrompt(payload.text), payload.images);
    } else {
      await streamResponse([userMsg]);
    }
  };

  const isGenerating = videoState.status === "generating";

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming || isGenerating) return;
    const newHistory: ChatMessage[] = [...messages, { role: "user", text: trimmed, images: [] }];
    setMessages(newHistory);
    setInput("");
    if (isVideoRequest(trimmed)) {
      stopVideoTimers();
      setVideoState({ status: "idle" });
      startVideoGeneration(buildSoraPrompt(trimmed), []);
    } else {
      streamResponse(newHistory);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleThreadNewChat = () => {
    setMessages([]);
    setInput("");
    setIsStreaming(false);
    if (openedFromAgentNavRef.current) {
      setShowLanding(true);
    }
  };

  const canSend = Boolean(input.trim()) && !isStreaming && !isGenerating;

  return (
    <div className="flex min-h-0 flex-1 flex-col pr-4 pt-4 pb-4">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-[#f6f6f6]">
        <div className="flex min-h-0 min-w-0 flex-1 flex-row">
          {agentPanelOpen ? (
            <aside
              className="flex w-[216px] shrink-0 flex-col border-r border-solid bg-[#f6f6f6]"
              style={{ borderColor: "var(--color-neutral-fill-low-inverse)" }}
              aria-label="Agent sidebar"
            >
              <div
                className="flex shrink-0 items-center justify-between border-b px-4 py-3"
                style={{ borderColor: "var(--color-neutral-fill-low-inverse)" }}
              >
                <span
                  style={{
                    fontFamily: '"TikTok Sans", system-ui, sans-serif',
                    fontSize: "16px",
                    fontWeight: 500,
                    lineHeight: "24px",
                    color: "#0074a6",
                  }}
                >
                  Chat
                </span>
                <button
                  type="button"
                  onClick={() => setAgentPanelOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded transition-colors hover:bg-black/5"
                  title="Hide sidebar"
                >
                  <span className="inline-flex" style={{ transform: "scaleX(-1)" }}>
                    <IconAsset name="icon_show-sidebar.svg" size={18} alt="" />
                  </span>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <button
                  type="button"
                  onClick={handleThreadNewChat}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm transition-colors hover:bg-black/5"
                  style={{
                    fontFamily: '"TikTok Sans", system-ui, sans-serif',
                    color: "var(--color-neutral-high-on-surface)",
                  }}
                >
                  <AgentToolbarPlusIcon size={16} />
                  New chat
                </button>
                <div className="px-3 pb-3">
                  <div
                    className="flex items-center gap-2 rounded-full px-3 py-2"
                    style={{ background: "var(--color-neutral-surface2)" }}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="7" cy="7" r="5.5" stroke="var(--color-neutral-on-surface)" strokeWidth="1.5"/>
                      <path d="M11 11L14 14" stroke="var(--color-neutral-on-surface)" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span className="text-sm" style={{ color: "var(--color-neutral-on-surface)" }}>Search</span>
                  </div>
                </div>
              </div>
            </aside>
          ) : null}

          <div
            className="creative-agent-chat-bg flex min-h-0 min-w-0 flex-1 flex-row"
            style={{
              background: "linear-gradient(to bottom, #f6f6f6, #f7f8fb)",
            }}
          >
            {/* Toolbar pinned to left edge of gray container, outside mx-auto centering */}
            {!agentPanelOpen && (
              <div className="flex shrink-0 flex-col items-start gap-3 pl-4" style={{ paddingTop: "16px" }}>
                <button
                  type="button"
                  onClick={() => setAgentPanelOpen(true)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[100px] transition-colors hover:bg-black/5"
                  title="Show sidebar"
                >
                  <span className="inline-flex">
                    <IconAsset name="icon_show-sidebar.svg" size={18} alt="" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleThreadNewChat}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[100px] transition-colors hover:bg-black/5"
                  title="New chat"
                >
                  <AgentToolbarPlusIcon size={18} />
                </button>
              </div>
            )}

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div
              className="mx-auto flex h-full min-h-0 w-full flex-col pr-4"
              style={{
                maxWidth: "750px",
                backdropFilter: "blur(2px)",
              }}
            >
              <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <header className="shrink-0 pb-1 pt-4">
                  <p
                    className="text-left"
                    style={{
                      fontFamily: '"TikTok Sans", system-ui, sans-serif',
                      fontSize: "16px",
                      fontWeight: 500,
                      lineHeight: "24px",
                      color: "#0074a6",
                    }}
                  >
                    Symphony
                  </p>
                </header>

                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div className="min-h-0 flex-1 overflow-y-auto pb-4 pt-2">
                {showLanding ? (
                  <div className="flex w-full flex-col gap-6 pt-[66px]">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-2">
                        <div style={{
                          width: 24,
                          height: 24,
                          background: "linear-gradient(135deg, #31BDB8, #95AEFE, #A1A1FA)",
                          WebkitMaskImage: "url('/icons/icon_creativeagent.svg')",
                          WebkitMaskSize: "contain",
                          WebkitMaskRepeat: "no-repeat",
                          WebkitMaskPosition: "center",
                          maskImage: "url('/icons/icon_creativeagent.svg')",
                          maskSize: "contain",
                          maskRepeat: "no-repeat",
                          maskPosition: "center",
                        }} />
                      </div>
                      <div
                        className="text-left"
                        style={{
                          fontFamily: '"TikTok Sans Display", system-ui, sans-serif',
                          fontSize: "24px",
                          fontWeight: 500,
                          lineHeight: "32px",
                          letterSpacing: "0.24px",
                          color: "var(--color-neutral-high-on-surface)",
                        }}
                      >
                        <p className="mb-0">Hi, I&apos;m your Symphony creative agent.</p>
                        <p className="mb-0">Pick a trend and make ✨TikTok-ready✨ ads</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4">
                      <PromptBox onSubmit={handleLandingSubmit} />
                      <QuickActions variant="creative-agent" />
                    </div>
                  </div>
                ) : (
                  <div className="flex w-full flex-col gap-6 text-left">
                    {messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {msg.role === "user" ? (
                          <div
                            style={{
                              backgroundColor: "#e0eaf7",
                              borderRadius: "20px 20px 0 20px",
                              padding: "12px 16px",
                              maxWidth: "720px",
                              fontSize: "14px",
                              lineHeight: "20px",
                              letterSpacing: "0.0938px",
                              color: "var(--color-neutral-high-on-surface)",
                            }}
                          >
                            {msg.images.length > 0 && (
                              <div className="mb-2 flex flex-wrap gap-2">
                                {msg.images.map((src, j) => (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    key={j}
                                    src={src}
                                    alt=""
                                    className="max-h-[200px] max-w-[200px] rounded-lg border border-white/50 object-cover"
                                  />
                                ))}
                              </div>
                            )}
                            {msg.text ? <p className="whitespace-pre-wrap text-left">{msg.text}</p> : null}
                          </div>
                        ) : (
                          <div
                            className="text-left"
                            style={{
                              fontSize: "14px",
                              lineHeight: "20px",
                              letterSpacing: "0.0938px",
                              color: "var(--color-neutral-high-on-surface)",
                              maxWidth: "720px",
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {msg.content}
                            {isStreaming && i === messages.length - 1 && (
                              <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-current" />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    {/* Video generation state */}
                    {(videoState.status === "generating" || videoState.status === "done" || videoState.status === "error") && (
                      <div className="flex justify-start">
                        {videoState.status === "generating" && (
                          <VideoGeneratingTile progress={videoState.progress} />
                        )}
                        {videoState.status === "done" && videoState.url && (
                          <video
                            src={videoState.url}
                            controls
                            playsInline
                            autoPlay
                            loop
                            style={{
                              width: "270px",
                              height: "480px",
                              borderRadius: "16px",
                              objectFit: "cover",
                              background: "#000",
                            }}
                          />
                        )}
                        {videoState.status === "error" && (
                          <div
                            style={{
                              fontSize: "14px",
                              color: "#c0392b",
                              maxWidth: "500px",
                              padding: "12px 16px",
                              backgroundColor: "#fff5f5",
                              borderRadius: "12px",
                              border: "1px solid #fecaca",
                            }}
                          >
                            Video generation failed: {videoState.message}
                          </div>
                        )}
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                )}
                  </div>

                  {!showLanding ? (
                    <div
                      className="creative-agent-composer-strip shrink-0 pb-4"
                      style={{ background: "#f7f8fb" }}
                    >
                      <div
                        className="w-full rounded-2xl border border-solid bg-[var(--color-neutral-surface)] p-3 transition-[border-color]"
                        style={{
                          borderColor: composerFocused
                            ? "var(--color-primary-fill)"
                            : "var(--color-neutral-fill-low-inverse)",
                        }}
                      >
                        <textarea
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={handleKeyDown}
                          onFocus={() => setComposerFocused(true)}
                          onBlur={() => setComposerFocused(false)}
                          placeholder="Describe any changes you want, or ask a question."
                          disabled={isStreaming || isGenerating}
                          className="w-full flex-1 resize-none border-none bg-transparent text-left outline-none"
                          style={{
                            fontSize: "14px",
                            lineHeight: "20px",
                            letterSpacing: "0.0938px",
                            color: input
                              ? "var(--color-neutral-high-on-surface)"
                              : "var(--color-neutral-low-on-surface)",
                            minHeight: "48px",
                          }}
                          rows={2}
                        />
                        <div className="flex items-end justify-end">
                          <button
                            type="button"
                            onClick={handleSend}
                            disabled={!canSend}
                            className="flex shrink-0 items-center justify-center transition-opacity"
                            style={{
                              width: "24px",
                              height: "24px",
                              borderRadius: "9999px",
                              background: canSend ? "var(--color-primary-fill)" : "#ECECED",
                            }}
                            aria-label="Send"
                          >
                            <ArrowUpIcon color={canSend ? "#fff" : "#A9ABAC"} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

// ─── Video Generating Tile ────────────────────────────────────────────────────

function VideoGeneratingTile({ progress }: { progress: number }) {
  const r = 36;
  const circumference = 2 * Math.PI * r; // ≈ 226.2
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div
      style={{
        width: "270px",
        height: "480px",
        backgroundColor: "#F8F8F9",
        borderRadius: "16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
      }}
    >
      <svg width="84" height="84" viewBox="0 0 84 84" fill="none">
        <defs>
          <linearGradient id="vgt-ring-grad" x1="84" y1="0" x2="0" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#31BDB8" />
            <stop offset="100%" stopColor="#009995" />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle cx="42" cy="42" r={r} fill="none" stroke="#ECECED" strokeWidth="6" />
        {/* Progress arc */}
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="url(#vgt-ring-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 42 42)"
          style={{ transition: "stroke-dashoffset 0.7s linear" }}
        />
        {/* Percentage */}
        <text
          x="42"
          y="47"
          textAnchor="middle"
          fontSize="16"
          fontWeight="400"
          fill="#121212"
          fontFamily="TikTok Sans, system-ui, sans-serif"
        >
          {progress}%
        </text>
      </svg>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          alignItems: "center",
          width: "220px",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            fontWeight: 500,
            lineHeight: "16px",
            color: "#121212",
            letterSpacing: "0.1608px",
            textAlign: "center",
            fontFamily: "TikTok Sans, system-ui, sans-serif",
            margin: 0,
          }}
        >
          Generating...
        </p>
        <p
          style={{
            fontSize: "12px",
            fontWeight: 400,
            lineHeight: "16px",
            color: "#6D6E70",
            letterSpacing: "0.1608px",
            textAlign: "center",
            fontFamily: "TikTok Sans, system-ui, sans-serif",
            margin: 0,
          }}
        >
          This may take a few minutes. Once completed, your video will be in{" "}
          <span style={{ color: "#009995" }}>History.</span>
        </p>
      </div>
    </div>
  );
}

function AgentToolbarPlusIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.99999 0.931641C7.27614 0.931641 7.49999 1.1555 7.49999 1.43164V12.5686C7.49999 12.8447 7.27613 13.0686 6.99999 13.0686C6.72385 13.0686 6.49999 12.8447 6.49999 12.5686V1.43164C6.49999 1.1555 6.72385 0.931641 6.99999 0.931641Z"
        fill="var(--color-neutral-low-on-surface)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.931641 7.00011C0.931641 6.72397 1.1555 6.50011 1.43164 6.50011L12.5686 6.50011C12.8447 6.50011 13.0686 6.72397 13.0686 7.00011C13.0686 7.27625 12.8447 7.50011 12.5686 7.50011L1.43164 7.50011C1.1555 7.50011 0.931641 7.27625 0.931641 7.00011Z"
        fill="var(--color-neutral-low-on-surface)"
      />
    </svg>
  );
}

function ArrowUpIcon({ color = "#fff" }: { color?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M6 10V2M6 2L2.5 5.5M6 2L9.5 5.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
