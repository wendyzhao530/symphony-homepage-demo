"use client";

const imgCard1_back = "/home/tiles/tile_1a.svg";
const imgCard1_mid = "/home/tiles/tile_1b.svg";
const imgCard1_front = "/home/tiles/tile_1c.svg";

const imgCard2_back = "/home/tiles/tile_2a.svg";
const imgCard2_mid = "/home/tiles/tile_2b.svg";
const imgCard2_front = "/home/tiles/tile_2c.svg";

const imgCard3_back = "/home/tiles/tile_3a.svg";
const imgCard3_mid = "/home/tiles/tile_3b.svg";
const imgCard3_front = "/home/tiles/tile_3c.svg";

const TILE_W = 50;
const TILE_H = 87;

/** Shared layout: z-1 back (right), z-2 mid, z-3 front (left, on top) */
const FAN_LAYERS = [
  {
    position:
      "left-[7px] top-[14px] z-[1] rotate-[28.45deg] group-hover:rotate-[33deg]",
  },
  {
    position:
      "left-[12px] top-[6px] z-[2] rotate-[9.89deg] group-hover:rotate-[13.5deg]",
  },
  {
    position:
      "left-0 top-0 z-[3] -rotate-[6.95deg] group-hover:-rotate-[10.5deg]",
  },
] as const;

const HOME_TILES: {
  title: string;
  subtitle?: string;
  sources: [string, string, string];
}[] = [
  { title: "Video prompts", sources: [imgCard1_back, imgCard1_mid, imgCard1_front] },
  { title: "Trending templates", sources: [imgCard2_back, imgCard2_mid, imgCard2_front] },
  { title: "Top-performing ads", sources: [imgCard3_back, imgCard3_mid, imgCard3_front] },
];

/** Creative agent empty state — Figma 97:14335 */
const AGENT_TILES: {
  title: string;
  subtitle?: string;
  sources: [string, string, string];
}[] = [
  { title: "Video prompts", sources: [imgCard1_back, imgCard1_mid, imgCard1_front] },
  { title: "Trending templates", sources: [imgCard2_back, imgCard2_mid, imgCard2_front] },
  { title: "Top-performing ads", sources: [imgCard3_back, imgCard3_mid, imgCard3_front] },
];

export default function QuickActions({
  variant = "home",
}: {
  variant?: "home" | "creative-agent";
}) {
  const tiles = variant === "creative-agent" ? AGENT_TILES : HOME_TILES;
  return (
    <div className="flex gap-4 w-full">
      {tiles.map((t) => (
        <FanTile key={t.title} title={t.title} subtitle={t.subtitle} sources={t.sources} />
      ))}
    </div>
  );
}

function FanTile({
  title,
  subtitle,
  sources,
}: {
  title: string;
  subtitle?: string;
  sources: [string, string, string];
}) {
  return (
    <button
      type="button"
      className="group relative flex-1 cursor-pointer overflow-hidden rounded-[16px] bg-[var(--color-neutral-surface)] transition-shadow duration-200 hover:shadow-[var(--shadow-level3)]"
      style={{
        height: "82px",
        border: "0.906px solid var(--color-neutral-fill-low-inverse)",
        textAlign: "left",
      }}
      aria-label={title}
    >
      <p
        className="absolute z-10 whitespace-pre-wrap font-medium leading-5"
        style={{
          fontSize: "14px",
          left: "15px",
          top: "15px",
          maxWidth: subtitle ? "136px" : "120px",
          color: "var(--color-neutral-high-on-surface)",
        }}
      >
        {title}
        {subtitle ? (
          <>
            {"\n"}
            {subtitle}
          </>
        ) : null}
      </p>
      <div
        className="absolute pointer-events-none transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
        style={{ right: "-15px", bottom: "-58px", width: "110px", height: "115px" }}
      >
        {FAN_LAYERS.map((layer, i) => (
          <div
            key={i}
            className={`absolute transition-transform duration-200 ease-out will-change-transform ${layer.position}`}
            style={{ width: TILE_W, height: TILE_H }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sources[i]}
              alt=""
              className="w-full h-full object-cover rounded-[4px] shadow-sm"
            />
          </div>
        ))}
      </div>
    </button>
  );
}
