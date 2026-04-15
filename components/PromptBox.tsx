"use client";

import { useState, useRef, useEffect } from "react";
import IconAsset from "@/components/IconAsset";

type Model = {
  id: string;
  name: string;
  tags: { label: string; variant: "info" | "neutral" }[];
};

const MODELS: Model[] = [
  {
    id: "video-pro",
    name: "Video 2.0 Pro",
    tags: [
      { label: "Omni-reference", variant: "info" },
      { label: "Best quality", variant: "info" },
    ],
  },
  {
    id: "video-fast",
    name: "Video 2.0 Fast",
    tags: [
      { label: "Omni-reference", variant: "neutral" },
      { label: "Fast generation", variant: "neutral" },
    ],
  },
  {
    id: "sora2",
    name: "Sora 2",
    tags: [{ label: "UGC look and feel", variant: "neutral" }],
  },
];

type AutoMode = { id: string; label: string; description: string };
const AUTO_MODES: AutoMode[] = [
  {
    id: "auto",
    label: "Auto mode",
    description: "Automatically proceed, good for fast results",
  },
  {
    id: "manual",
    label: "Manual mode",
    description: "Ask for inputs on key milestones, good for precise control",
  },
];

/** `public/home/upload_01.png` … `upload_03.png` */
const UPLOAD_POPOVER_THUMBS: { src: string; ok: boolean }[] = [
  { src: "/home/upload_01.png", ok: true },
  { src: "/home/upload_02.png", ok: false },
  { src: "/home/upload_03.png", ok: false },
];

export type PromptSubmitPayload = { text: string; images: string[] };

async function blobUrlsToDataUrls(urls: string[]): Promise<string[]> {
  const results: string[] = [];
  for (const url of urls) {
    const res = await fetch(url);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
    results.push(dataUrl);
  }
  return results;
}

export default function PromptBox({
  onSubmit,
}: {
  onSubmit?: (payload: PromptSubmitPayload) => void;
}) {
  const [text, setText] = useState("");
  const [selectedModel, setSelectedModel] = useState<Model>(MODELS[0]); // Video 2.0 Pro default
  const [selectedMode, setSelectedMode] = useState<AutoMode>(AUTO_MODES[0]);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [showModePicker, setShowModePicker] = useState(false);
  const [showUploadDropdown, setShowUploadDropdown] = useState(false);
  const [showUploadPopover, setShowUploadPopover] = useState(false);
  const [attachedImages, setAttachedImages] = useState<string[]>([]);

  const modelRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelRef.current && !modelRef.current.contains(e.target as Node))
        setShowModelPicker(false);
      if (modeRef.current && !modeRef.current.contains(e.target as Node))
        setShowModePicker(false);
      if (uploadRef.current && !uploadRef.current.contains(e.target as Node))
        setShowUploadDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const urls = files.map((f) => URL.createObjectURL(f));
    setAttachedImages((prev) => [...prev, ...urls].slice(0, 5));
    setShowUploadDropdown(false);
    e.target.value = "";
  };

  const removeImage = (idx: number) => {
    setAttachedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="prompt-box w-full">
      {/* Prompt box: border, rounded-[16px], p-3, gap-2 */}
      <div
        className="flex flex-col gap-2 rounded-2xl border border-solid border-[var(--color-neutral-fill-low-inverse)] bg-[var(--color-neutral-surface)] p-3 transition-[border-color] focus-within:border-[var(--color-primary-fill)]"
        style={{
          borderRadius: "16px",
          minHeight: "148px",
        }}
      >
        {/* Attached images row */}
        {attachedImages.length > 0 && (
          <div className="flex gap-2.5 flex-wrap">
            {attachedImages.map((src, i) => (
              <div
                key={i}
                className="relative overflow-hidden shrink-0"
                style={{
                  width: 60,
                  height: 60,
                  border: "1px solid var(--color-neutral-fill-low-inverse)",
                  borderRadius: "8px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`image ${i + 1}`} className="w-full h-full object-cover" />
                <div
                  className="absolute bottom-0 left-0 px-1 py-0.5 text-white"
                  style={{
                    backgroundColor: "rgba(38,38,39,0.7)",
                    fontSize: 10,
                    borderRadius: "0 3px 0 0",
                    lineHeight: "12px",
                  }}
                >
                  image {i + 1}
                </div>
                <button
                  onClick={() => removeImage(i)}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/50 flex items-center justify-center text-white text-xs hover:bg-black/70"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Textarea — ks/text/body/Sm: 14px Regular, lineHeight 20px, color #87898b */}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            attachedImages.length > 0
              ? "Describe your video..."
              : "Select a TikTok trend, upload a product image, and describe the vision for your ad."
          }
          className="w-full resize-none outline-none border-none bg-transparent"
          style={{
            fontFamily: "inherit",
            fontSize: "14px",
            lineHeight: "20px",
            letterSpacing: "0.0938px",
            color: text
              ? "var(--color-neutral-high-on-surface)"
              : "var(--color-neutral-low-on-surface)",
            minHeight: "40px",
            flex: 1,
          }}
          rows={attachedImages.length > 0 ? 2 : 3}
        />

        {/* Bottom bar: items-end justify-between */}
        <div className="prompt-toolbar flex items-end justify-between gap-2">
          {/* Left controls */}
          <div className="flex items-center gap-2">
            {/* [+] icon button — KsIconButton size="sm" variant="default": 28×28, border, rounded-full */}
            <div ref={uploadRef} className="relative">
              <button
                type="button"
                className="flex items-center justify-center transition-colors hover:bg-[var(--color-neutral-surface3)]"
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "9999px",
                  backgroundColor: "var(--color-neutral-surface1)",
                  color: "var(--color-neutral-high-on-surface)",
                }}
                onMouseEnter={() => !showUploadDropdown && setShowUploadPopover(true)}
                onMouseLeave={() => setShowUploadPopover(false)}
                onClick={() => {
                  setShowUploadPopover(false);
                  setShowUploadDropdown((v) => !v);
                }}
                aria-label="Add attachment"
              >
                <span className="prompt-toolbar-icon inline-flex items-center justify-center">
                  <IconAsset name="icon_plus-add.svg" size={14} alt="" />
                </span>
              </button>

              {/* Hover popover */}
              {showUploadPopover && !showUploadDropdown && (
                <div
                  className="absolute bottom-10 left-0 bg-[var(--color-neutral-surface)] rounded-2xl p-4 fade-in z-30 flex flex-col gap-4"
                  style={{ boxShadow: "0px 8px 28px 0px rgba(0,0,0,0.12)", width: "481px" }}
                >
                  <div className="flex gap-2">
                    {UPLOAD_POPOVER_THUMBS.map((thumb, i) => (
                      <UploadPopoverThumb key={i} src={thumb.src} ok={thumb.ok} />
                    ))}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p
                      style={{
                        fontSize: "14px",
                        fontWeight: 500,
                        color: "var(--color-neutral-high-on-surface)",
                      }}
                    >
                      Upload photos &amp; files
                    </p>
                    <div
                      style={{
                        fontSize: "12px",
                        lineHeight: "16px",
                        color: "var(--color-neutral-on-surface)",
                      }}
                    >
                      <p>9 images (JPG/PNG/WEBP)</p>
                      <p>3 audio files (15s total, ≥2s each)</p>
                      <p>Use images that do not contain human faces.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Click dropdown */}
              {showUploadDropdown && (
                <div
                  className="absolute bottom-10 left-0 bg-[var(--color-neutral-surface)] rounded-lg py-1 fade-in z-30"
                  style={{ boxShadow: "0px 8px 20px 0px rgba(0,0,0,0.12)", minWidth: "280px" }}
                >
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-3 whitespace-nowrap px-3 py-2.5 text-left transition-colors hover:bg-[var(--color-neutral-surface1)]"
                    style={{
                      fontSize: "14px",
                      color: "var(--color-neutral-high-on-surface)",
                    }}
                    onClick={() => { setShowUploadDropdown(false); fileInputRef.current?.click(); }}
                  >
                    <ImageUploadIcon />
                    Upload an image
                  </button>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-3 whitespace-nowrap px-3 py-2.5 text-left transition-colors hover:bg-[var(--color-neutral-surface1)]"
                    style={{
                      fontSize: "14px",
                      color: "var(--color-neutral-high-on-surface)",
                    }}
                    onClick={() => setShowUploadDropdown(false)}
                  >
                    <AssetLibraryIcon />
                    Select from asset library
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>

            {/* TikTok trend button — KsButton size="sm": filled gray pill, no border */}
            <button
              type="button"
              className="flex items-center gap-1 transition-colors hover:bg-[var(--color-neutral-surface3)]"
              style={{
                height: "28px",
                padding: "0 8px",
                backgroundColor: "var(--color-neutral-surface1)",
                borderRadius: "9999px",
                fontSize: "12px",
                fontWeight: 500,
                lineHeight: "16px",
                letterSpacing: 0,
                color: "var(--color-neutral-high-on-surface)",
              }}
            >
              <span className="prompt-toolbar-icon inline-flex items-center justify-center">
                <IconAsset name="icon_plus-add.svg" size={14} alt="" />
              </span>
              <span>TikTok trend</span>
            </button>

            {/* Model picker — KsButton size="sm": filled gray pill, no border */}
            <div ref={modelRef} className="relative">
              <button
                type="button"
                className="flex items-center gap-1 transition-colors hover:bg-[var(--color-neutral-surface3)]"
                style={{
                  height: "28px",
                  padding: "0 8px",
                  backgroundColor: "var(--color-neutral-surface1)",
                  borderRadius: "9999px",
                  fontSize: "12px",
                  fontWeight: 500,
                  lineHeight: "16px",
                  letterSpacing: 0,
                  color: "var(--color-neutral-high-on-surface)",
                }}
                onClick={() => {
                  setShowModelPicker((v) => !v);
                  setShowModePicker(false);
                }}
              >
                <span>{selectedModel.name}</span>
                <span className="prompt-toolbar-icon inline-flex items-center justify-center">
                  <IconAsset name="icon_caret_down.svg" size={14} alt="" />
                </span>
              </button>

              {showModelPicker && (
                <div
                  className="absolute bottom-10 left-0 bg-[var(--color-neutral-surface)] rounded-lg py-1 fade-in z-30"
                  style={{ boxShadow: "0px 8px 20px 0px rgba(0,0,0,0.12)", width: "357px" }}
                >
                  {MODELS.map((model, idx) => (
                    <div key={model.id}>
                      <button
                        className="w-full flex flex-col gap-2 px-3 py-2 text-left rounded transition-colors"
                        style={{
                          backgroundColor:
                            selectedModel.id === model.id
                              ? "var(--color-primary-surface2)"
                              : "var(--color-neutral-surface)",
                        }}
                        onMouseEnter={(e) => {
                          if (selectedModel.id !== model.id)
                            (e.currentTarget as HTMLElement).style.backgroundColor =
                            "var(--color-neutral-surface1)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.backgroundColor =
                            selectedModel.id === model.id
                            ? "var(--color-primary-surface2)"
                            : "var(--color-neutral-surface)";
                        }}
                        onClick={() => { setSelectedModel(model); setShowModelPicker(false); }}
                      >
                        <span
                          style={{
                            fontSize: "14px",
                            fontWeight: 400,
                            color: "var(--color-neutral-high-on-surface)",
                          }}
                        >
                          {model.name}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {model.tags.map((tag) => (
                            <Tag key={tag.label} label={tag.label} variant={tag.variant} />
                          ))}
                        </div>
                      </button>
                      {idx < MODELS.length - 1 && (
                        <div
                          className="mx-2 my-1"
                          style={{
                            height: "1px",
                            backgroundColor: "var(--color-neutral-fill-low-inverse)",
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Auto mode — transparent bg, no border, same text style */}
            <div ref={modeRef} className="relative">
              <button
                type="button"
                className="flex items-center gap-1 rounded-full transition-colors hover:bg-[var(--color-neutral-surface1)]"
                style={{
                  height: "28px",
                  padding: "0 8px",
                  fontSize: "12px",
                  fontWeight: 500,
                  lineHeight: "16px",
                  letterSpacing: 0,
                  color: "var(--color-neutral-high-on-surface)",
                }}
                onClick={() => {
                  setShowModePicker((v) => !v);
                  setShowModelPicker(false);
                }}
              >
                <span className="prompt-toolbar-icon inline-flex items-center justify-center">
                  <IconAsset
                    name={selectedMode.id === "auto" ? "icon_auto.svg" : "icon_manual.svg"}
                    size={14}
                    alt=""
                  />
                </span>
                <span>{selectedMode.id === "auto" ? "Auto" : "Manual"}</span>
                <span className="prompt-toolbar-icon inline-flex items-center justify-center">
                  <IconAsset name="icon_caret_down.svg" size={14} alt="" />
                </span>
              </button>

              {showModePicker && (
                <div
                  className="absolute bottom-10 right-0 bg-[var(--color-neutral-surface)] rounded-lg py-1 fade-in z-30"
                  style={{ boxShadow: "0px 8px 20px 0px rgba(0,0,0,0.12)", width: "280px" }}
                >
                  {AUTO_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      className="w-full flex items-start gap-2 px-3 py-2 text-left rounded transition-colors"
                      style={{
                        backgroundColor:
                          selectedMode.id === mode.id
                            ? "var(--color-primary-surface2)"
                            : "var(--color-neutral-surface)",
                      }}
                      onMouseEnter={(e) => {
                        if (selectedMode.id !== mode.id)
                          (e.currentTarget as HTMLElement).style.backgroundColor =
                            "var(--color-neutral-surface1)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor =
                          selectedMode.id === mode.id
                            ? "var(--color-primary-surface2)"
                            : "var(--color-neutral-surface)";
                      }}
                      onClick={() => { setSelectedMode(mode); setShowModePicker(false); }}
                    >
                      <span className="prompt-toolbar-icon mt-0.5 inline-flex shrink-0 items-center justify-center">
                        <IconAsset
                          name={mode.id === "auto" ? "icon_auto.svg" : "icon_manual.svg"}
                          size={14}
                          alt=""
                        />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span
                          style={{
                            fontSize: "14px",
                            fontWeight: 400,
                            color: "var(--color-neutral-high-on-surface)",
                          }}
                        >
                          {mode.label}
                        </span>
                        <span
                          style={{
                            fontSize: "12px",
                            lineHeight: "16px",
                            color: "var(--color-neutral-on-surface)",
                          }}
                        >
                          {mode.description}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Send button — 24×24 teal circle */}
            <button
              type="button"
              className="flex items-center justify-center shrink-0 transition-opacity"
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "9999px",
                background:
                  text.trim() || attachedImages.length > 0
                    ? "var(--color-primary-fill)"
                    : "var(--color-neutral-fill-low-inverse)",
              }}
              disabled={!text.trim() && attachedImages.length === 0}
              aria-label="Send"
              onClick={async () => {
                if ((!text.trim() && attachedImages.length === 0) || !onSubmit) return;
                const images = await blobUrlsToDataUrls(attachedImages);
                onSubmit({ text: text.trim(), images });
                attachedImages.forEach((u) => URL.revokeObjectURL(u));
                setAttachedImages([]);
                setText("");
              }}
            >
              <ArrowUpIcon
                color={text.trim() || attachedImages.length > 0 ? "#fff" : "#A9ABAC"}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UploadPopoverThumb({ src, ok }: { src: string; ok: boolean }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-lg bg-[var(--color-neutral-surface2)]"
      style={{
        width: 145,
        height: 112,
        border: "1px solid var(--color-neutral-fill-low-inverse)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute top-2 right-2 z-[1] flex items-center justify-center">
        <IconAsset
          name={ok ? "icon_status-success.svg" : "icon_status-error.svg"}
          size={20}
          alt=""
        />
      </div>
    </div>
  );
}

function Tag({ label, variant }: { label: string; variant: "info" | "neutral" }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full"
      style={{
        backgroundColor: variant === "info" ? "#E8FBF9" : "#F2F3F3",
        color: variant === "info" ? "#017976" : "#6D6E70",
        fontSize: "12px",
        lineHeight: "16px",
        fontWeight: 500,
      }}
    >
      {label}
    </span>
  );
}

function ArrowUpIcon({ color = "#fff" }: { color?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 10V2M6 2L2.5 5.5M6 2L9.5 5.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ImageUploadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="3.5" width="13" height="10" rx="1.5" stroke="#6D6E70" strokeWidth="1.2" />
      <circle cx="5" cy="7" r="1.5" fill="#6D6E70" />
      <path d="M1.5 11L5 8L7.5 10.5L10 8.5L14.5 13" stroke="#6D6E70" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AssetLibraryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" stroke="#6D6E70" strokeWidth="1.2" />
      <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" stroke="#6D6E70" strokeWidth="1.2" />
      <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" stroke="#6D6E70" strokeWidth="1.2" />
      <rect x="9" y="9" width="5.5" height="5.5" rx="1" stroke="#6D6E70" strokeWidth="1.2" />
    </svg>
  );
}
