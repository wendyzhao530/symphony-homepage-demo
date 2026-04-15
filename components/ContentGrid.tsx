"use client";

import { useState, useRef, useEffect, type CSSProperties } from "react";
import IconAsset from "@/components/IconAsset";

/** MP4s: `public/inspofeed/inspo_template_01.mp4` … `inspo_template_20.mp4` */
const FALLBACK_GRADIENTS = [
  "linear-gradient(160deg, #7CB9E8 0%, #1E6091 100%)",
  "linear-gradient(160deg, #C4A882 0%, #6B4C20 100%)",
  "linear-gradient(160deg, #D4B896 0%, #8B6914 100%)",
  "linear-gradient(160deg, #B8A9C9 0%, #4A3F6B 100%)",
  "linear-gradient(160deg, #98C9A3 0%, #2D5A3D 100%)",
];

const INSPO_TITLES = [
  "Grow your business",
  "Product spotlight",
  "Lifestyle moment",
  "Trend take",
  "Brand story",
  "Holiday push",
  "UGC style clip",
  "Before & after",
  "Tutorial hook",
  "Sale announcement",
  "New arrival",
  "Social proof",
  "Creator collab",
  "Sound trend",
  "Challenge format",
  "Carousel tease",
  "Shop the look",
  "App promo",
  "Event invite",
  "Launch teaser",
];

const CONTENT_ITEMS = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(2, "0");
  return {
    id: n,
    tag: i === 0 ? "TikTok top ads" : "Clip",
    isTopAd: i === 0,
    duration: ["00:05", "00:08", "00:06", "00:10", "00:12"][i % 5],
    title: INSPO_TITLES[i] ?? `Template ${pad}`,
    video: `/inspofeed/inspo_template_${pad}.mp4`,
    poster: null as string | null,
    fallbackBg: FALLBACK_GRADIENTS[i % FALLBACK_GRADIENTS.length],
  };
});

const INSPIRATION_TYPES = ["All inspiration", "Video ads", "Image ads", "Templates"];
const INDUSTRIES = ["Industry", "Beauty", "Fashion", "Food & Beverage", "Tech"];

const tagRestingStyle: CSSProperties = {
  backgroundColor: "rgba(38, 38, 39, 0.72)",
  backdropFilter: "blur(6px)",
  fontSize: "12px",
  fontWeight: 400,
  lineHeight: "16px",
  letterSpacing: "0.134px",
  color: "#FFFFFF",
};

function ContentCard({ item }: { item: (typeof CONTENT_ITEMS)[number] }) {
  const [hovered, setHovered] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = muted;
  }, [muted]);

  const play = () => {
    const v = videoRef.current;
    if (v && !videoFailed) {
      v.muted = muted;
      v.play().catch(() => {});
    }
  };
  const stop = () => {
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className="group relative rounded-[16px] overflow-hidden cursor-pointer transition-shadow duration-200 hover:shadow-[var(--shadow-level4)] text-left"
      style={{ height: "455px", flexShrink: 0 }}
      onMouseEnter={() => {
        setHovered(true);
        play();
      }}
      onMouseLeave={() => {
        setHovered(false);
        stop();
      }}
    >
      {!videoFailed && (
        <video
          ref={videoRef}
          src={item.video}
          poster={item.poster ?? undefined}
          loop
          muted={muted}
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-[16px]"
          onError={() => setVideoFailed(true)}
        />
      )}

      {videoFailed && item.fallbackBg && (
        <div
          className="absolute inset-0 rounded-[16px]"
          style={{ background: item.fallbackBg }}
        />
      )}

      {videoFailed && item.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.poster}
          alt=""
          className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-[16px]"
        />
      )}

      <div
        className="absolute inset-0 rounded-[16px] pointer-events-none"
        style={{ boxShadow: "inset 0px 2.265px 9.059px 0px rgba(79,80,97,0.04)" }}
      />

      {!hovered && (
        <>
          <div className="absolute top-0 left-0 right-0 p-3 flex justify-start">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap"
              style={tagRestingStyle}
            >
              {item.isTopAd ? <TrendingIcon /> : <CarouselIcon />}
              {item.tag}
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-3 flex justify-start">
            <span
              className="inline-flex items-center px-3 py-1.5 rounded-full"
              style={tagRestingStyle}
            >
              {item.duration}
            </span>
          </div>
        </>
      )}

      {hovered && (
        <>
          <div
            className="absolute top-0 left-0 right-0 flex items-end justify-start p-1 rounded-t-[16px]"
            style={{
              paddingBottom: "36px",
              background: "linear-gradient(to top, rgba(0,0,0,0) 0%, rgba(0,0,0,0.6) 100%)",
            }}
          >
            <button
              type="button"
              className="pointer-events-auto flex cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[var(--color-neutral-surface)]/12"
              style={{ width: "36px", height: "36px" }}
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              aria-label={muted ? "Unmute" : "Mute"}
            >
              <span style={{ filter: "brightness(0) invert(1)" }}>
                <IconAsset
                  name={muted ? "icon_volume-mute.svg" : "icon_volume-on.svg"}
                  size={16}
                  alt=""
                />
              </span>
            </button>
          </div>
          <div
            className="absolute bottom-0 left-0 right-0 flex flex-col justify-end rounded-b-[16px]"
            style={{
              height: "195px",
              background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)",
              padding: "16px 12px",
            }}
          >
            <p
              className="font-medium text-white overflow-hidden text-ellipsis whitespace-nowrap w-full text-left"
              style={{
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: "20px",
                letterSpacing: "0.0938px",
                color: "#FFFFFF",
                textShadow: "0px 8px 28px rgba(0,0,0,0.12)",
              }}
            >
              {item.title}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default function ContentGrid() {
  const [search, setSearch] = useState("");
  const [inspirationType, setInspirationType] = useState("All inspiration");
  const [industry, setIndustry] = useState("Industry");
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showIndustryDropdown, setShowIndustryDropdown] = useState(false);

  return (
    <section className="pb-12 w-full text-left">
      <div className="px-6 w-full">
        <h2
          className="font-medium mb-4 w-full text-left"
          style={{
            fontSize: "20px",
            lineHeight: "28px",
            color: "var(--color-neutral-high-on-surface)",
            fontFamily: '"TikTok Sans Display", system-ui, sans-serif',
          }}
        >
          Get inspired by new TikTok content
        </h2>

        <div className="flex flex-wrap items-center gap-3 mb-5 justify-start">
          <div
            className="flex items-center gap-2 px-3 rounded-lg border bg-[var(--color-neutral-surface)]"
            style={{
              borderColor: "var(--color-neutral-fill-low)",
              height: "36px",
              width: "256px",
            }}
          >
            <SearchIcon />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="flex-1 outline-none border-none bg-transparent text-left"
              style={{
                fontSize: "14px",
                lineHeight: "20px",
                color: "var(--color-neutral-on-surface)",
              }}
            />
          </div>

          <div className="relative">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 rounded-lg border bg-[var(--color-neutral-surface)] px-3 transition-colors hover:bg-[var(--color-neutral-surface1)]"
              style={{
                borderColor: "var(--color-neutral-fill-low)",
                height: "36px",
                color: "var(--color-neutral-high-on-surface)",
                fontSize: "14px",
              }}
              onClick={() => {
                setShowTypeDropdown((v) => !v);
                setShowIndustryDropdown(false);
              }}
            >
              {inspirationType}
              <IconAsset name="icon_caret_down.svg" size={12} alt="" />
            </button>
            {showTypeDropdown && (
              <div
                className="absolute top-10 left-0 bg-[var(--color-neutral-surface)] rounded-lg py-1 z-20 fade-in text-left"
                style={{ boxShadow: "var(--shadow-level3)", minWidth: "180px" }}
              >
                {INSPIRATION_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className="w-full cursor-pointer px-3 py-2.5 text-left text-sm transition-colors hover:bg-[var(--color-neutral-surface1)]"
                    style={{
                      color:
                        type === inspirationType
                          ? "var(--color-primary-on-surface)"
                          : "var(--color-neutral-high-on-surface)",
                      backgroundColor:
                        type === inspirationType
                          ? "var(--color-primary-surface2)"
                          : "var(--color-neutral-surface)",
                    }}
                    onClick={() => {
                      setInspirationType(type);
                      setShowTypeDropdown(false);
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 rounded-lg border bg-[var(--color-neutral-surface)] px-3 transition-colors hover:bg-[var(--color-neutral-surface1)]"
              style={{
                borderColor: "var(--color-neutral-fill-low)",
                height: "36px",
                color: "var(--color-neutral-high-on-surface)",
                fontSize: "14px",
              }}
              onClick={() => {
                setShowIndustryDropdown((v) => !v);
                setShowTypeDropdown(false);
              }}
            >
              {industry}
              <IconAsset name="icon_caret_down.svg" size={12} alt="" />
            </button>
            {showIndustryDropdown && (
              <div
                className="absolute top-10 left-0 bg-[var(--color-neutral-surface)] rounded-lg py-1 z-20 fade-in text-left"
                style={{ boxShadow: "var(--shadow-level3)", minWidth: "160px" }}
              >
                {INDUSTRIES.map((ind) => (
                  <button
                    key={ind}
                    type="button"
                    className="w-full cursor-pointer px-3 py-2.5 text-left text-sm transition-colors hover:bg-[var(--color-neutral-surface1)]"
                    style={{
                      color:
                        ind === industry
                          ? "var(--color-primary-on-surface)"
                          : "var(--color-neutral-high-on-surface)",
                      backgroundColor:
                        ind === industry
                          ? "var(--color-primary-surface2)"
                          : "var(--color-neutral-surface)",
                    }}
                    onClick={() => {
                      setIndustry(ind);
                      setShowIndustryDropdown(false);
                    }}
                  >
                    {ind}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className="grid gap-4 px-6 w-full text-left"
        style={{ gridTemplateColumns: "repeat(5, 1fr)" }}
      >
        {CONTENT_ITEMS.map((item) => (
          <ContentCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="4.5" stroke="#87898B" strokeWidth="1.3" />
      <path d="M11 11L13.5 13.5" stroke="#87898B" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function TrendingIcon() {
  return (
    <svg width="13" height="8" viewBox="0 0 13 7.43" fill="none" aria-hidden>
      <path
        clipRule="evenodd"
        d="M7.692 0.5C7.692 0.224 7.916 0 8.192 0H12.5C12.776 0 13 0.224 13 0.5V4.815C13 5.091 12.776 5.315 12.5 5.315C12.224 5.315 12 5.091 12 4.815V1.707L7.792 5.915C7.698 6.009 7.571 6.062 7.438 6.062C7.306 6.062 7.179 6.009 7.085 5.915L4.652 3.482L0.854 7.281C0.658 7.476 0.342 7.476 0.146 7.281C-0.049 7.085 -0.049 6.769 0.146 6.573L4.298 2.421C4.392 2.328 4.519 2.275 4.652 2.275C4.785 2.275 4.912 2.328 5.006 2.421L7.438 4.854L11.293 1H8.192C7.916 1 7.692 0.776 7.692 0.5Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

function CarouselIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <rect x="3" y="2" width="8" height="10" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1 4v6M13 4v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
