"use client";

import { useState } from "react";
import { useHomeChat } from "@/components/HomeShell";
import IconAsset from "@/components/IconAsset";

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  children?: { id: string; label: string }[];
};

const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    icon: <HomeIcon />,
  },
];

const NAV_TOOLS: NavItem[] = [
  {
    id: "creative-agent",
    label: "Creative agent",
    icon: <IconAsset name="icon_creativeagent.svg" alt="" />,
  },
];

const NAV_BOTTOM: NavItem[] = [
  {
    id: "assets",
    label: "Assets",
    icon: <IconAsset name="icon_assets.svg" alt="" />,
  },
];

export default function SideNav() {
  const { chatSession, goHome, openCreativeAgentEmpty } = useHomeChat();
  const creativeAgentActive = chatSession !== null;
  const [expanded, setExpanded] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(["generation", "avatar", "variations"])
  );

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resolvePress = (id: string) => {
    if (id === "home") return goHome;
    if (id === "creative-agent") return openCreativeAgentEmpty;
    return undefined;
  };

  return (
    <aside
      className="sidebar-transition fixed left-0 z-40 flex flex-col overflow-hidden"
      style={{
        top: "64px",
        bottom: 0,
        width: expanded ? "224px" : "56px",
        backgroundColor: expanded ? "var(--color-neutral-surface)" : "transparent",
        borderRight: expanded ? "1px solid var(--color-neutral-fill-low-inverse)" : "none",
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="flex flex-col gap-2 p-2 flex-1 overflow-y-auto overflow-x-hidden">
        {NAV_ITEMS.map((item) => (
          <NavItemRow
            key={item.id}
            item={item}
            expanded={expanded}
            isActive={item.id === "home" ? !creativeAgentActive : false}
            onPress={resolvePress(item.id)}
          />
        ))}


        <div className="flex flex-col gap-1">
          {NAV_TOOLS.map((item) => (
            <div key={item.id}>
              <NavItemRow
                item={item}
                expanded={expanded}
                isActive={item.id === "creative-agent" ? creativeAgentActive : false}
                hasChildren={!!item.children?.length}
                groupExpanded={expandedGroups.has(item.id)}
                onToggle={() => item.children && toggleGroup(item.id)}
                onPress={resolvePress(item.id)}
              />
              {item.children && expandedGroups.has(item.id) && expanded && (
                <div className="flex flex-col gap-0.5 mt-0.5">
                  {item.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      className="w-full rounded py-2.5 text-left text-sm font-normal transition-colors hover:bg-[var(--color-neutral-surface1)]"
                      style={{
                        paddingLeft: "32px",
                        paddingRight: "10px",
                        color: "var(--color-neutral-high-on-surface)",
                        fontSize: "14px",
                        lineHeight: "20px",
                      }}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>


        <div className="flex flex-col gap-1">
          {NAV_BOTTOM.map((item) => (
            <NavItemRow key={item.id} item={item} expanded={expanded} />
          ))}
        </div>
      </div>
    </aside>
  );
}

function NavItemRow({
  item,
  expanded,
  isActive = false,
  hasChildren,
  groupExpanded,
  onToggle,
  onPress,
}: {
  item: NavItem;
  expanded: boolean;
  isActive?: boolean;
  hasChildren?: boolean;
  groupExpanded?: boolean;
  onToggle?: () => void;
  onPress?: () => void;
}) {

  return (
    <button
      type="button"
      onClick={() => {
        onPress?.();
        onToggle?.();
      }}
      className="flex items-center rounded w-full transition-colors shrink-0"
      style={{
        minHeight: "40px",
        paddingLeft: "8px",
        paddingRight: "8px",
        paddingTop: "10px",
        paddingBottom: "10px",
        gap: expanded ? "8px" : "0",
        backgroundColor: isActive ? "var(--color-primary-surface2)" : "transparent",
        cursor: "pointer",
      }}
    >
      <span
        className={`side-nav-icon flex shrink-0 items-center justify-center ${isActive ? "side-nav-icon--active" : ""}`}
        style={{
          width: "20px",
          height: "20px",
          color: isActive ? "var(--color-primary-on-surface)" : "var(--color-neutral-high-on-surface)",
        }}
      >
        {item.icon}
      </span>

      {expanded && (
        <span
          className="flex-1 text-left text-sm font-medium truncate"
          style={{
            color: isActive
              ? "var(--color-primary-on-surface)"
              : "var(--color-neutral-high-on-surface)",
            lineHeight: "20px",
          }}
        >
          {item.label}
        </span>
      )}

      {expanded && hasChildren && (
        <span
          className="side-nav-icon flex shrink-0 items-center justify-center transition-transform"
          style={{
            width: 14,
            height: 14,
            transform: groupExpanded ? "rotate(0deg)" : "rotate(180deg)",
          }}
        >
          <IconAsset name="icon_caret_down.svg" size={14} alt="" />
        </span>
      )}
    </button>
  );
}

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M2 6.5L8 1.5L14 6.5V14.5H10V10H6V14.5H2V6.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
