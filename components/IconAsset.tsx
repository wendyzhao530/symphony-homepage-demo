import type { CSSProperties } from "react";

/** Local SVGs from /public/icons — use as <img> so stroke/fill from file stay correct */
export default function IconAsset({
  name,
  size = 16,
  className,
  style,
  alt = "",
}: {
  name: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/icons/${name}`}
      alt={alt}
      width={size}
      height={size}
      className={className}
      style={{ display: "block", flexShrink: 0, ...style }}
    />
  );
}
