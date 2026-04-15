"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type ChatSession = {
  initialMessage: string;
  initialImages: string[];
  /** false = creative agent empty state (no auto stream) */
  autoStart: boolean;
  /** Remount CreativeAgent when opening a new session */
  nonce: number;
};

type HomeChatContextValue = {
  chatSession: ChatSession | null;
  setChatSession: (session: ChatSession | null) => void;
  goHome: () => void;
  openCreativeAgentEmpty: () => void;
};

const HomeChatContext = createContext<HomeChatContextValue | null>(null);

export function useHomeChat() {
  const ctx = useContext(HomeChatContext);
  if (!ctx) {
    throw new Error("useHomeChat must be used within HomeShell");
  }
  return ctx;
}

export default function HomeShell({ children }: { children: ReactNode }) {
  const [chatSession, setChatSessionState] = useState<ChatSession | null>(null);

  const setChatSession = useCallback((session: ChatSession | null) => {
    setChatSessionState(session);
  }, []);

  const goHome = useCallback(() => setChatSessionState(null), []);

  const openCreativeAgentEmpty = useCallback(() => {
    setChatSessionState({
      initialMessage: "",
      initialImages: [],
      autoStart: false,
      nonce: Date.now(),
    });
  }, []);

  const value = useMemo(
    () => ({ chatSession, setChatSession, goHome, openCreativeAgentEmpty }),
    [chatSession, setChatSession, goHome, openCreativeAgentEmpty]
  );

  return (
    <HomeChatContext.Provider value={value}>{children}</HomeChatContext.Provider>
  );
}
