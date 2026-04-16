"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import IconAsset from "@/components/IconAsset";

// ─── Types ────────────────────────────────────────────────────────────────────

type ClusterStatus = "hot" | "rising" | "new";

type Cluster = {
  name: string;
  count: number;
  status: ClusterStatus;
  video_urls?: string[];
  desc: string;
  industries: string[];
};

type MockData = {
  hot_topad: Record<string, Cluster[]>;
  new_rising_topad: Record<string, Cluster[]>;
  templates: Record<string, Cluster[]>;
};

type GenreTab = "Top Ad Trends" | "Templates" | "AI Videos";
type HotFilter = "Hot" | "New & Rising";
type VideoItem = { url: string; cluster: Cluster; clusterIdx: number; industryLabel: string };

type SearchCluster = {
  name: string;
  desc: string;
  count: number;
  industries: string[];
  video_urls: string[];
};

// ─── Constants ────────────────────────────────────────────────────────────────

const GENRE_TABS: { id: GenreTab; subtitle: string }[] = [
  { id: "Top Ad Trends", subtitle: "Real high-performing ads · Replicable Yours" },
  { id: "Templates", subtitle: "AI-generated templates · Badcase-rate validated" },
  { id: "AI Videos", subtitle: "Real creator stories · Authentic UGC style" },
];

const INDUSTRIES = [
  "All Industries",
  "Beauty & Personal Care",
  "Apps",
  "Food & Beverage",
  "Apparel & Accessories",
  "Games",
  "Health",
];

const INDUSTRY_KEY_MAP: Record<string, string> = {
  "All Industries": "All",
  "Beauty & Personal Care": "Beauty & Personal Care",
  "Apps": "Apps",
  "Food & Beverage": "Food & Beverage",
  "Apparel & Accessories": "Apparel & Accessories",
  "Games": "Games",
  "Health": "Health",
};

const CHIP_COLORS = [
  { bg: "#E6F1FB", text: "#0C447C" },
  { bg: "#E1F5EE", text: "#085041" },
  { bg: "#EEEDFE", text: "#3C3489" },
  { bg: "#FBEAF0", text: "#72243E" },
  { bg: "#FAEEDA", text: "#633806" },
  { bg: "#EAF3DE", text: "#27500A" },
  { bg: "#FAECE7", text: "#712B13" },
  { bg: "#F1EFE8", text: "#444441" },
];

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function getChipColor(name: string) {
  return CHIP_COLORS[hashStr(name) % CHIP_COLORS.length];
}

function getBadge(status: ClusterStatus): { label: string; bg: string } {
  if (status === "rising") return { label: "📈 Rising", bg: "#1D9E75" };
  if (status === "new") return { label: "✨ New", bg: "#378ADD" };
  return { label: "🔥 Hot", bg: "#E24B4A" };
}

function getChipPrefix(status: ClusterStatus, hotFilter: HotFilter) {
  if (hotFilter !== "New & Rising") return "";
  if (status === "rising") return "📈 ";
  if (status === "new") return "✨ ";
  return "";
}

function randomDuration(seed: number) {
  return `00:${String(10 + (seed % 6)).padStart(2, "0")}`;
}

function randomViews(seed: number) {
  const v = 100 + (seed * 137) % 4900;
  return v >= 1000 ? `${(v / 1000).toFixed(1)}M` : `${v}K`;
}

// Flat interleaved video list from clusters (max 12)
function buildFlatVideos(clusters: Cluster[], industryLabel: string): VideoItem[] {
  const result: VideoItem[] = [];
  const maxRounds = 5;
  for (let r = 0; r < maxRounds; r++) {
    for (let ci = 0; ci < clusters.length; ci++) {
      const c = clusters[ci];
      const urls = c.video_urls ?? [];
      if (urls.length === 0) continue;
      const take = Math.min(
        Math.ceil((c.count / (clusters[0]?.count || 1)) * maxRounds),
        urls.length
      );
      if (r < take) {
        result.push({ url: urls[r % urls.length], cluster: c, clusterIdx: ci, industryLabel });
      }
    }
  }
  return result.slice(0, 12);
}

// ─── Search Icon ──────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="4.5" stroke="#87898B" strokeWidth="1.3" />
      <path d="M11 11L13.5 13.5" stroke="#87898B" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  return (
    <div style={{
      position: "fixed", bottom: "32px", left: "50%", transform: "translateX(-50%)",
      backgroundColor: "rgba(30,30,30,0.92)", color: "#fff",
      padding: "11px 24px", borderRadius: "10px",
      fontSize: "14px", fontWeight: 500, zIndex: 3000,
      boxShadow: "0 4px 16px rgba(0,0,0,0.25)", whiteSpace: "nowrap",
      pointerEvents: "none",
    }}>
      {message}
    </div>
  );
}

// ─── SearchBox ────────────────────────────────────────────────────────────────

function SearchBox({
  searchIndex,
  hotClusters,
  onSelectCluster,
  onClear,
  onQueryChange,
}: {
  searchIndex: SearchCluster[];
  hotClusters: { name: string }[];
  onSelectCluster: (c: SearchCluster) => void;
  onClear: () => void;
  onQueryChange: (q: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<SearchCluster[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      setTotalMatches(0);
      onQueryChange("");
      return;
    }
    debounceRef.current = setTimeout(() => {
      const q = query.toLowerCase();
      const matched = searchIndex
        .filter((c) => c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q))
        .sort((a, b) => b.count - a.count);
      setResults(matched.slice(0, 10));
      setTotalMatches(matched.length);
      onQueryChange(query);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, searchIndex, onQueryChange]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setTotalMatches(0);
    onQueryChange("");
    onClear();
  };

  const handleSelect = (c: SearchCluster) => {
    setQuery(c.name);
    setFocused(false);
    onQueryChange(c.name);
    onSelectCluster(c);
  };

  const handleHotClick = (name: string) => {
    setQuery(name);
    // trigger debounce immediately by setting query; useEffect will fire
  };

  const showEmpty = focused && !query.trim();
  const showResults = focused && !!query.trim();

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      {/* Input */}
      <div style={{
        display: "flex", alignItems: "center", gap: "8px",
        height: "36px", padding: "0 12px", borderRadius: "20px",
        border: `1px solid ${focused ? "#00C9A7" : "#D0D0D0"}`,
        backgroundColor: "#fff", width: "220px",
        transition: "border-color 0.15s",
      }}>
        <SearchIcon />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder="Search"
          style={{
            flex: 1, border: "none", outline: "none", fontSize: "13px",
            backgroundColor: "transparent", color: "#333",
          }}
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              width: "16px", height: "16px", borderRadius: "50%",
              backgroundColor: "#BEBEBE", color: "#fff",
              border: "none", cursor: "pointer", fontSize: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Dropdown */}
      {(showEmpty || showResults) && (
        <div style={{
          position: "absolute", top: "44px", left: 0,
          minWidth: "340px",
          backgroundColor: "#fff", borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.10)",
          maxHeight: "400px", overflowY: "auto",
          zIndex: 200,
        }}>
          {/* Empty: Trending Searches */}
          {showEmpty && (
            <div style={{ padding: "14px 16px" }}>
              <div style={{ fontSize: "13px", fontWeight: 500, color: "#888", marginBottom: "10px" }}>
                Trending Searches
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {hotClusters.slice(0, 5).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleHotClick(c.name)}
                    style={{
                      padding: "5px 12px", borderRadius: "16px",
                      backgroundColor: "#F2F2F2", border: "none",
                      color: "#555", fontSize: "12px", cursor: "pointer",
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {showResults && results.length === 0 && (
            <div style={{ padding: "24px 16px", textAlign: "center", color: "#aaa", fontSize: "14px" }}>
              No results found
            </div>
          )}

          {/* Results list */}
          {showResults && results.length > 0 && (
            <>
              {results.map((c, i) => (
                <div key={c.name}>
                  <button
                    type="button"
                    onClick={() => handleSelect(c)}
                    style={{
                      width: "100%", textAlign: "left",
                      padding: "10px 16px", background: "none", border: "none",
                      cursor: "pointer", display: "block",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#F8F8F8"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = ""; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "5px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 500, color: "#111" }}>{c.name}</span>
                      <span style={{ fontSize: "13px", color: "#bbb", marginLeft: "12px", flexShrink: 0 }}>{c.count}</span>
                    </div>
                    {c.industries.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                        {c.industries.map((ind) => (
                          <span
                            key={ind}
                            style={{
                              fontSize: "10px", padding: "2px 7px", borderRadius: "10px",
                              backgroundColor: "#F2F2F2", color: "#888",
                            }}
                          >
                            {ind}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                  {i < results.length - 1 && (
                    <div style={{ height: "1px", backgroundColor: "#F0F0F0", margin: "0 16px" }} />
                  )}
                </div>
              ))}
              {totalMatches > 10 && (
                <div style={{
                  padding: "10px 16px", textAlign: "center",
                  fontSize: "12px", color: "#aaa",
                  borderTop: "1px solid #F0F0F0",
                }}>
                  {totalMatches} results total
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── LazyIframe ───────────────────────────────────────────────────────────────

function LazyIframe({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { rootMargin: "100px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {visible ? (
        <iframe
          src={src}
          style={{
            width: "100%",
            height: "calc(115% + 70px)",
            marginTop: "-70px",
            border: "none",
            pointerEvents: "none",
          }}
          allowFullScreen
        />
      ) : (
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#2a2a2a,#1a1a1a)" }} />
      )}
    </div>
  );
}

// ─── Video Card (Top Ad Trends) ───────────────────────────────────────────────

function VideoCard({ item, idx, onClick }: { item: VideoItem; idx: number; onClick: () => void }) {
  const badge = getBadge(item.cluster.status);
  const color = getChipColor(item.cluster.name);
  const dur = randomDuration(idx + item.clusterIdx);
  const views = randomViews(idx * 7 + item.clusterIdx * 13);
  const ctr = (3 + (idx * 17 + item.clusterIdx * 7) % 12).toFixed(1);
  const spent = (5 + (idx * 3 + item.clusterIdx) % 30) + 0.3;
  const displayIndustry = item.cluster.industries?.[0] ?? item.industryLabel;

  return (
    <div
      onClick={onClick}
      className="cursor-pointer"
      style={{
        borderRadius: "12px", border: "1px solid #E5E5E5",
        backgroundColor: "#FFFFFF", overflow: "hidden",
        transition: "transform 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.10)";
        (e.currentTarget as HTMLElement).style.borderColor = "#C0C0C0";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
        (e.currentTarget as HTMLElement).style.borderColor = "#E5E5E5";
      }}
    >
      {/* Video 9:14 */}
      <div style={{ position: "relative", paddingTop: "155.5%", backgroundColor: "#1a1a1a" }}>
        <LazyIframe src={item.url} />
        <div style={{
          position: "absolute", top: "8px", left: "8px",
          backgroundColor: badge.bg, color: "#fff",
          fontSize: "11px", fontWeight: 600, padding: "2px 7px", borderRadius: "20px",
        }}>
          {badge.label}
        </div>
        <div style={{
          position: "absolute", bottom: "8px", right: "8px",
          backgroundColor: "rgba(0,0,0,0.55)", color: "#fff",
          fontSize: "11px", padding: "2px 6px", borderRadius: "4px",
        }}>
          {dur}
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: "5px" }}>
        <span style={{
          display: "inline-block",
          backgroundColor: color.bg, color: color.text,
          fontSize: "11px", fontWeight: 500, padding: "2px 8px", borderRadius: "20px",
          alignSelf: "flex-start", maxWidth: "100%",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {item.cluster.name}
        </span>
        <p style={{ fontSize: "12px", color: "#888", margin: 0 }}>
          {displayIndustry} · {views} views
        </p>
        <p style={{ fontSize: "11px", color: "#aaa", margin: 0 }}>
          CTR Top {ctr}% · ${spent.toFixed(1)}K spent
        </p>
      </div>
    </div>
  );
}

// ─── Template Card ────────────────────────────────────────────────────────────

function TemplateCard({ cluster, idx, onClick }: { cluster: Cluster; idx: number; onClick: () => void }) {
  const badge = getBadge(cluster.status);
  const dur = randomDuration(idx + 3);
  // gradient thumbnails — no real video
  const gradients = [
    "linear-gradient(135deg,#667eea,#764ba2)",
    "linear-gradient(135deg,#f093fb,#f5576c)",
    "linear-gradient(135deg,#4facfe,#00f2fe)",
    "linear-gradient(135deg,#43e97b,#38f9d7)",
    "linear-gradient(135deg,#fa709a,#fee140)",
    "linear-gradient(135deg,#a18cd1,#fbc2eb)",
    "linear-gradient(135deg,#fccb90,#d57eeb)",
    "linear-gradient(135deg,#a1c4fd,#c2e9fb)",
  ];
  const bg = gradients[hashStr(cluster.name) % gradients.length];

  return (
    <div
      onClick={onClick}
      className="cursor-pointer"
      style={{
        borderRadius: "12px", border: "1px solid #E5E5E5",
        backgroundColor: "#FFFFFF", overflow: "hidden",
        transition: "transform 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.10)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      {/* Thumbnail 9:10 */}
      <div style={{ position: "relative", paddingTop: "111%", background: bg }}>
        <div style={{
          position: "absolute", top: "8px", left: "8px",
          backgroundColor: badge.bg, color: "#fff",
          fontSize: "11px", fontWeight: 600, padding: "2px 7px", borderRadius: "20px",
        }}>
          {badge.label}
        </div>
        <div style={{
          position: "absolute", bottom: "8px", right: "8px",
          backgroundColor: "rgba(0,0,0,0.45)", color: "#fff",
          fontSize: "11px", padding: "2px 6px", borderRadius: "4px",
        }}>
          {dur}
        </div>
        {/* Play icon */}
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            width: "44px", height: "44px", borderRadius: "50%",
            backgroundColor: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>
          </div>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
        <p style={{ fontSize: "14px", fontWeight: 500, color: "#111", margin: 0, lineHeight: "20px" }}>
          {cluster.name}
        </p>
        <p style={{
          fontSize: "12px", color: "#888", margin: 0, lineHeight: "17px",
          overflow: "hidden", display: "-webkit-box",
          WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const,
        }}>
          {cluster.desc}
        </p>
        {cluster.industries.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {cluster.industries.slice(0, 3).map((ind) => (
              <span key={ind} style={{
                fontSize: "11px", padding: "2px 8px", borderRadius: "20px",
                backgroundColor: "#F0F0F0", color: "#555",
              }}>
                {ind}
              </span>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          style={{
            marginTop: "4px", padding: "7px 12px", borderRadius: "8px",
            backgroundColor: "#E6F1FB", color: "#185FA5",
            fontSize: "13px", fontWeight: 500, border: "none", cursor: "pointer",
            textAlign: "left" as const, transition: "background 0.15s",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#d0e5f7"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#E6F1FB"; }}
        >
          Generate with this template →
        </button>
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function Modal({
  item,
  allClusters,
  onClose,
}: {
  item: VideoItem | null;
  allClusters: Cluster[];
  onClose: () => void;
}) {
  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    if (item) setPrompt(item.cluster.desc.slice(0, 120) + "...");
  }, [item]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!item) return null;

  const others = allClusters.filter((c) => c.name !== item.cluster.name);
  const tag2 = others[item.clusterIdx % others.length]?.name ?? "Trending";
  const tag3 = others[(item.clusterIdx + 3) % others.length]?.name ?? "Rising";

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "24px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#fff", borderRadius: "16px",
          display: "flex", flexDirection: "row",
          height: "88vh",
          width: "fit-content",
          maxWidth: "min(calc(100vw - 48px), 1300px)",
          overflow: "hidden", position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", minHeight: 0 }}>
          {/* Left: wider video panel */}
          <div style={{ width: "calc(88vh * 0.75)", flexShrink: 0, backgroundColor: "#111", position: "relative", borderRadius: "16px 0 0 16px", overflow: "hidden", display: "flex", alignItems: "stretch", justifyContent: "center" }}>
            {item.url ? (
              <iframe
                src={item.url}
                style={{
                  width: "calc(88vh * 9 / 16)",
                  flexShrink: 0,
                  height: "calc(100% + 70px)",
                  marginTop: "-70px",
                  border: "none",
                }}
                allowFullScreen
              />
            ) : (
              <div style={{
                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)",
              }}>
                <div style={{
                  width: "60px", height: "60px", borderRadius: "50%",
                  backgroundColor: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>
                </div>
              </div>
            )}
            {/* Trend tags */}
            <div style={{ position: "absolute", bottom: "16px", left: "16px", right: "16px", display: "flex", gap: "6px", flexWrap: "nowrap", overflow: "hidden" }}>
              {[{ name: item.cluster.name, dark: true }, { name: tag2, dark: false }, { name: tag3, dark: false }].map((t) => (
                <span key={t.name} style={{
                  padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 500,
                  backgroundColor: t.dark ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.2)",
                  color: "#fff", backdropFilter: "blur(4px)",
                  border: t.dark ? "none" : "1px solid rgba(255,255,255,0.3)",
                  whiteSpace: "nowrap", flexShrink: 1, minWidth: 0,
                  overflow: "hidden", textOverflow: "ellipsis",
                }}>
                  {t.name}
                </span>
              ))}
            </div>
          </div>

          {/* Right: info panel — light theme matching homepage */}
          <div style={{
            width: "400px",
            flexShrink: 0,
            boxSizing: "border-box",
            backgroundColor: "#fff", borderRadius: "0 16px 16px 0",
            display: "flex", flexDirection: "column", overflow: "hidden",
            borderLeft: "1px solid #F0F0F0",
          }}>
            {/* ── Header ── */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "20px 20px 14px",
              borderBottom: "1px solid #F0F0F0",
            }}>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#111" }}>Replace or Upload Reference</span>
              <button onClick={onClose} style={{
                width: "28px", height: "28px", borderRadius: "50%", border: "none",
                backgroundColor: "#F2F2F2", color: "#555",
                fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>✕</button>
            </div>

            {/* ── Image thumbnails ── */}
            <div style={{ display: "flex", gap: "10px", padding: "16px 20px", alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{
                  width: "72px", height: "72px", borderRadius: "8px",
                  backgroundColor: "#F5F5F5", border: "1px solid #E8E8E8",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <span style={{ fontSize: "28px" }}>🖼️</span>
                </div>
                <span style={{ fontSize: "11px", color: "#888" }}>Image 1</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{
                  width: "72px", height: "72px", borderRadius: "8px",
                  border: "1.5px dashed #D0D0D0", backgroundColor: "#FAFAFA",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", gap: "2px",
                }}>
                  <span style={{ fontSize: "20px", color: "#999" }}>+</span>
                  <span style={{ fontSize: "11px", color: "#999" }}>Reference</span>
                </div>
              </div>
            </div>

            {/* ── Prompt label + language ── */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0 20px 8px",
            }}>
              <span style={{ fontSize: "14px", fontWeight: 500, color: "#111" }}>Prompt</span>
              <button style={{
                display: "flex", alignItems: "center", gap: "4px",
                padding: "4px 10px", borderRadius: "6px",
                backgroundColor: "#F2F2F2", border: "1px solid #E5E5E5",
                color: "#555", fontSize: "12px", cursor: "pointer",
              }}>
                English
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 3.5L5 6.5L8 3.5" stroke="#888" strokeWidth="1.3" strokeLinecap="round"/></svg>
              </button>
            </div>

            {/* ── Prompt textarea ── */}
            <div style={{ flex: 1, padding: "0 20px", display: "flex", flexDirection: "column", minHeight: 0 }}>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                style={{
                  flex: 1, width: "100%", minHeight: "120px",
                  backgroundColor: "#FAFAFA", border: "1px solid #E5E5E5",
                  borderRadius: "10px", padding: "12px 14px",
                  fontSize: "13px", lineHeight: "20px", color: "#333",
                  resize: "none", outline: "none", fontFamily: "inherit",
                }}
              />
            </div>

            {/* ── Bottom params + generate ── */}
            <div style={{ padding: "12px 20px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px", flexWrap: "wrap" }}>
                {["Seedance 2.0", "3:4", "720p", "9s"].map((p) => (
                  <button key={p} style={{
                    display: "flex", alignItems: "center", gap: "3px",
                    padding: "5px 10px", borderRadius: "8px",
                    backgroundColor: "#F2F2F2", border: "1px solid #E5E5E5",
                    color: "#444", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap",
                  }}>
                    {p} <span style={{ fontSize: "9px", color: "#999" }}>▾</span>
                  </button>
                ))}
                <button style={{
                  padding: "5px 10px", borderRadius: "8px",
                  backgroundColor: "#F2F2F2", border: "1px solid #E5E5E5",
                  color: "#444", fontSize: "13px", cursor: "pointer",
                }}>@</button>
                <button style={{
                  display: "flex", alignItems: "center", gap: "3px",
                  padding: "5px 10px", borderRadius: "8px",
                  backgroundColor: "#F2F2F2", border: "1px solid #E5E5E5",
                  color: "#444", fontSize: "12px", cursor: "pointer",
                }}>✦ 9</button>
              </div>
              <button
                type="button"
                style={{
                  width: "100%", padding: "13px",
                  backgroundColor: "#00C9A7", color: "#fff",
                  border: "none", borderRadius: "10px",
                  fontSize: "15px", fontWeight: 700, cursor: "pointer",
                }}
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ContentGrid ─────────────────────────────────────────────────────────

export default function ContentGrid() {
  const [data, setData] = useState<MockData | null>(null);
  const [searchIndex, setSearchIndex] = useState<SearchCluster[]>([]);
  const [activeTab, setActiveTab] = useState<GenreTab>("Top Ad Trends");
  const [hotFilter, setHotFilter] = useState<HotFilter>("Hot");
  const [industry, setIndustry] = useState("All Industries");
  const [showIndustryDropdown, setShowIndustryDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSearchCluster, setSelectedSearchCluster] = useState<SearchCluster | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [activeChip, setActiveChip] = useState("All");
  const [showMorePanel, setShowMorePanel] = useState(false);
  const [modalItem, setModalItem] = useState<VideoItem | null>(null);
  const chipScrollRef = useRef<HTMLDivElement>(null);
  const chipScrollAnimRef = useRef<number | undefined>(undefined);
  const chipHoveredRef = useRef(false);
  const chipDraggingRef = useRef(false);
  const chipDragStartX = useRef(0);
  const chipDragScrollLeft = useRef(0);

  useEffect(() => {
    fetch("/mock_data_final.json")
      .then((r) => r.json())
      .then((d: MockData) => setData(d));
    fetch("/search_index.json")
      .then((r) => r.json())
      .then((d: SearchCluster[]) => setSearchIndex(d));
  }, []);

  // Reset chip & more panel when filters change
  useEffect(() => {
    setActiveChip("All");
    setShowMorePanel(false);
  }, [industry, hotFilter, activeTab]);

  // Auto-scroll chip bar: slow continuous scroll, hover to pause, drag to scroll
  useEffect(() => {
    if (activeTab !== "Top Ad Trends") return;

    // setInterval approach: 1px every 20ms ≈ 50px/s, reads ref fresh each tick
    const interval = setInterval(() => {
      const el = chipScrollRef.current;
      if (!el || chipHoveredRef.current || chipDraggingRef.current) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      el.scrollLeft = el.scrollLeft >= maxScroll ? 0 : el.scrollLeft + 1;
    }, 20);

    // Drag handlers — re-attached every time this effect runs
    const getEl = () => chipScrollRef.current;

    const onMouseDown = (e: MouseEvent) => {
      const el = getEl(); if (!el) return;
      chipDraggingRef.current = true;
      chipDragStartX.current = e.pageX;
      chipDragScrollLeft.current = el.scrollLeft;
      el.style.cursor = "grabbing";
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!chipDraggingRef.current) return;
      const el = getEl(); if (!el) return;
      e.preventDefault();
      el.scrollLeft = chipDragScrollLeft.current - (e.pageX - chipDragStartX.current);
    };
    const onMouseUp = () => {
      const el = getEl();
      chipDraggingRef.current = false;
      if (el) el.style.cursor = "grab";
    };
    const onMouseEnter = () => {
      const el = getEl();
      chipHoveredRef.current = true;
      if (el) el.style.cursor = "grab";
    };
    const onMouseLeave = () => {
      const el = getEl();
      chipHoveredRef.current = false;
      chipDraggingRef.current = false;
      if (el) el.style.cursor = "";
    };

    const el = chipScrollRef.current;
    if (el) {
      el.addEventListener("mousedown", onMouseDown);
      el.addEventListener("mousemove", onMouseMove);
      el.addEventListener("mouseup", onMouseUp);
      el.addEventListener("mouseenter", onMouseEnter);
      el.addEventListener("mouseleave", onMouseLeave);
    }

    return () => {
      clearInterval(interval);
      const node = chipScrollRef.current;
      if (node) {
        node.removeEventListener("mousedown", onMouseDown);
        node.removeEventListener("mousemove", onMouseMove);
        node.removeEventListener("mouseup", onMouseUp);
        node.removeEventListener("mouseenter", onMouseEnter);
        node.removeEventListener("mouseleave", onMouseLeave);
      }
    };
  }, [activeTab]);

  const industryKey = INDUSTRY_KEY_MAP[industry] ?? "All";
  const industryLabel = industry === "All Industries" ? "General" : industry;

  // Derive clusters from the right data source
  const clusters: Cluster[] = (() => {
    if (!data) return [];
    if (activeTab === "Top Ad Trends") {
      return hotFilter === "Hot"
        ? (data.hot_topad[industryKey] ?? [])
        : (data.new_rising_topad[industryKey] ?? []);
    }
    if (activeTab === "Templates") {
      const raw = data.templates[industryKey] ?? [];
      if (hotFilter === "Hot") return raw.filter((c) => c.status === "hot");
      const rising = raw.filter((c) => c.status === "rising" || c.status === "new");
      // Mock data often tags templates as "hot" only; avoid an empty grid when nothing is rising/new
      return rising.length > 0 ? rising : raw;
    }
    return [];
  })();

  // Chips (only for Top Ad) — filter by searchQuery text if active
  const displayedClusters = searchQuery
    ? clusters.filter((c) => {
        const q = searchQuery.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
      })
    : clusters;

  // Feed videos — selectedSearchCluster overrides normal chip-based feed
  const feedVideos: VideoItem[] = (() => {
    if (selectedSearchCluster) {
      return selectedSearchCluster.video_urls.map((url, i) => ({
        url,
        cluster: {
          name: selectedSearchCluster.name,
          count: selectedSearchCluster.count,
          status: "hot" as ClusterStatus,
          video_urls: selectedSearchCluster.video_urls,
          desc: selectedSearchCluster.desc,
          industries: selectedSearchCluster.industries,
        },
        clusterIdx: i,
        industryLabel: selectedSearchCluster.industries[0] ?? "General",
      }));
    }
    if (activeChip === "All") return buildFlatVideos(clusters, industryLabel);
    return clusters
      .filter((c) => c.name === activeChip)
      .flatMap((c, ci) =>
        (c.video_urls ?? []).map((url) => ({ url, cluster: c, clusterIdx: ci, industryLabel }))
      );
  })();

  const closeModal = useCallback(() => setModalItem(null), []);

  if (!data) {
    return (
      <section style={{ padding: "48px 24px", textAlign: "center", color: "#888" }}>
        Loading...
      </section>
    );
  }

  return (
    <>
      <section className="pb-12 w-full text-left" style={{ backgroundColor: "#FAFAFA" }}>
        <div className="px-6 w-full">

          {/* Title */}
          <h2
            className="font-medium w-full text-left"
            style={{
              fontSize: "20px", lineHeight: "28px",
              color: "var(--color-neutral-high-on-surface)",
              fontFamily: '"TikTok Sans Display", system-ui, sans-serif',
              marginBottom: "16px",
            }}
          >
            Get inspired by new TikTok content
          </h2>

          {/* ── Layer 1: Genre Tabs ── */}
          <div className="flex items-stretch mb-5" style={{ borderBottom: "1px solid #E5E5E5" }}>
            {GENRE_TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "flex-start",
                    paddingBottom: "14px", paddingRight: "40px",
                    borderBottom: isActive ? "2px solid #00C9A7" : "2px solid transparent",
                    marginBottom: "-1px", background: "none", cursor: "pointer", border: "none",
                    borderBottomStyle: "solid",
                    borderBottomWidth: "2px",
                    borderBottomColor: isActive ? "#00C9A7" : "transparent",
                  }}
                >
                  <span style={{
                    fontSize: "15px", fontWeight: isActive ? 600 : 500, lineHeight: "22px",
                    color: isActive ? "#00C9A7" : "var(--color-neutral-high-on-surface)",
                    whiteSpace: "nowrap",
                  }}>
                    {tab.id}
                  </span>
                  <span style={{
                    fontSize: "12px", lineHeight: "18px", marginTop: "3px",
                    color: isActive ? "#00C9A7" : "#999",
                    opacity: isActive ? 0.85 : 1, whiteSpace: "nowrap",
                  }}>
                    {tab.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ── Layer 2: Filter bar ── */}
          <div className="flex items-center flex-wrap mb-5" style={{ gap: "12px" }}>
            {/* Hot / New & Rising toggle */}
            <div style={{
              display: "flex", alignItems: "center",
              backgroundColor: "#EDEDEE", borderRadius: "20px", padding: "3px", gap: "2px",
            }}>
              {([["Hot", "Hot🔥"], ["New & Rising", "New & Rising✨"]] as const).map(([val, label]) => {
                const isActive = hotFilter === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setHotFilter(val)}
                    style={{
                      height: "30px", width: "120px", borderRadius: "18px",
                      fontSize: "13px", fontWeight: isActive ? 600 : 400,
                      color: isActive ? "#fff" : "#888",
                      backgroundColor: isActive ? "#222" : "transparent",
                      border: "none", cursor: "pointer",
                      transition: "all 0.15s", whiteSpace: "nowrap",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Industry dropdown */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setShowIndustryDropdown((v) => !v)}
                style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  height: "36px", padding: "0 14px", borderRadius: "20px",
                  border: "1px solid #D0D0D0", backgroundColor: "#fff",
                  fontSize: "13px", color: "#333", cursor: "pointer", whiteSpace: "nowrap",
                }}
              >
                {industry}
                <IconAsset name="icon_caret_down.svg" size={12} alt="" />
              </button>
              {showIndustryDropdown && (
                <div style={{
                  position: "absolute", top: "42px", left: 0,
                  backgroundColor: "#fff", borderRadius: "10px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                  minWidth: "220px", padding: "4px 0", zIndex: 30,
                }}>
                  {INDUSTRIES.map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      style={{
                        width: "100%", padding: "10px 16px", textAlign: "left",
                        fontSize: "14px", border: "none", cursor: "pointer",
                        backgroundColor: ind === industry ? "#E6F9F5" : "#fff",
                        color: ind === industry ? "#00A88C" : "#333",
                      }}
                      onClick={() => { setIndustry(ind); setShowIndustryDropdown(false); }}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search */}
            <SearchBox
              searchIndex={searchIndex}
              hotClusters={clusters.slice(0, 5)}
              onQueryChange={(q) => {
                setSearchQuery(q);
                if (!q) setSelectedSearchCluster(null);
              }}
              onSelectCluster={(c) => {
                if (activeTab === "Top Ad Trends") {
                  setSelectedSearchCluster(c);
                  // Highlight chip if it exists in current clusters
                  const match = clusters.find((cl) => cl.name === c.name);
                  setActiveChip(match ? c.name : "All");
                } else if (activeTab === "Templates") {
                  const allTemplateClusters = data
                    ? Object.values(data.templates).flat()
                    : [];
                  const exists = allTemplateClusters.some((cl) => cl.name === c.name);
                  if (exists) {
                    const found = allTemplateClusters.find((cl) => cl.name === c.name)!;
                    setModalItem({ url: "", cluster: found, clusterIdx: 0, industryLabel: c.industries[0] ?? "General" });
                  } else {
                    setToastMsg("No template available for this trend");
                  }
                }
              }}
              onClear={() => {
                setSelectedSearchCluster(null);
                setActiveChip("All");
              }}
            />
          </div>

          {/* ── Layer 3: Cluster chips (Top Ad only) ── */}
          {activeTab === "Top Ad Trends" && (
            <div style={{ marginBottom: "20px" }}>
              {/* Chip scroll row */}
              <div
                ref={chipScrollRef}
                style={{
                  display: "flex", gap: "8px", overflowX: "auto",
                  paddingBottom: "4px", scrollbarWidth: "none",
                  userSelect: "none",
                }}
                className="hide-scrollbar"
              >
                {/* All chip */}
                <button
                  type="button"
                  onClick={() => { setActiveChip("All"); setShowMorePanel(false); }}
                  style={{
                    flexShrink: 0, height: "32px", padding: "0 14px", borderRadius: "20px",
                    border: "1px solid #222",
                    backgroundColor: activeChip === "All" ? "#222" : "#fff",
                    color: activeChip === "All" ? "#fff" : "#333",
                    fontSize: "13px", fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
                  }}
                >
                  All
                </button>

                {displayedClusters.map((c) => {
                  const isActive = activeChip === c.name;
                  const prefix = getChipPrefix(c.status, hotFilter);
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => { setActiveChip(c.name); setShowMorePanel(false); }}
                      style={{
                        flexShrink: 0, height: "32px", padding: "0 12px", borderRadius: "20px",
                        border: "1px solid #E0E0E0",
                        backgroundColor: isActive ? "#222" : "#fff",
                        color: isActive ? "#fff" : "#333",
                        fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
                        display: "flex", alignItems: "center", gap: "5px",
                      }}
                    >
                      <span>{prefix}{c.name}</span>
                      <span style={{ fontSize: "11px", color: isActive ? "rgba(255,255,255,0.65)" : "#aaa" }}>
                        {c.count}
                      </span>
                    </button>
                  );
                })}

                {/* → 更多 */}
                <button
                  type="button"
                  onClick={() => setShowMorePanel((v) => !v)}
                  style={{
                    flexShrink: 0, height: "32px", padding: "0 14px", borderRadius: "20px",
                    border: "1px solid #E0E0E0",
                    backgroundColor: showMorePanel ? "#222" : "#fff",
                    color: showMorePanel ? "#fff" : "#555",
                    fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
                  }}
                >
                  {showMorePanel ? "✕ Collapse" : "→ More"}
                </button>
              </div>

              {/* Expanded "更多" panel */}
              {showMorePanel && (
                <div style={{
                  marginTop: "12px", padding: "20px",
                  backgroundColor: "#fff", borderRadius: "12px",
                  border: "1px solid #E5E5E5",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "#111" }}>
                      {industry === "All Industries" ? "All Industries" : industry} · Top Clusters
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMorePanel(false)}
                      style={{ fontSize: "18px", color: "#888", background: "none", border: "none", cursor: "pointer", lineHeight: 1 }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {clusters.slice(0, 50).map((c) => {
                      const isActive = activeChip === c.name;
                      const prefix = getChipPrefix(c.status, hotFilter);
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => { setActiveChip(c.name); setShowMorePanel(false); }}
                          style={{
                            height: "32px", padding: "0 12px", borderRadius: "20px",
                            border: "1px solid #E0E0E0",
                            backgroundColor: isActive ? "#222" : "#fff",
                            color: isActive ? "#fff" : "#333",
                            fontSize: "13px", cursor: "pointer", whiteSpace: "nowrap",
                            display: "flex", alignItems: "center", gap: "5px",
                          }}
                        >
                          <span>{prefix}{c.name}</span>
                          <span style={{ fontSize: "11px", color: isActive ? "rgba(255,255,255,0.65)" : "#aaa" }}>
                            {c.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Layer 4: Feed ── */}
        <div className="px-6">
          {activeTab === "Top Ad Trends" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
              {feedVideos.map((item, idx) => (
                <VideoCard
                  key={`${item.url}-${idx}`}
                  item={item}
                  idx={idx}
                  onClick={() => setModalItem(item)}
                />
              ))}
            </div>
          )}

          {activeTab === "Templates" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
              {clusters.map((c, idx) => (
                <TemplateCard
                  key={c.name}
                  cluster={c}
                  idx={idx}
                  onClick={() => setModalItem({
                    url: "",
                    cluster: c,
                    clusterIdx: idx,
                    industryLabel,
                  })}
                />
              ))}
            </div>
          )}

          {activeTab === "AI Videos" && (
            <div style={{ padding: "80px 0", textAlign: "center", color: "#aaa", fontSize: "16px" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎬</div>
              AI Videos — coming soon
            </div>
          )}
        </div>
      </section>

      <Modal item={modalItem} allClusters={clusters} onClose={closeModal} />
      {toastMsg && <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />}
    </>
  );
}
