"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { openAppointment } from "@/lib/appointment";
import { OPEN_CHAT } from "@/lib/assistant";
import type ChatSheet from "./ChatSheet";
import type { SheetHandle } from "./Sheet";

/**
 * Listens for the Chat button and fetches the panel on the first tap, so a visitor who never asks
 * anything downloads none of it. It is mounted once for the whole site, not in the page header, so
 * a conversation stays open while its reader moves from page to page.
 */
export default function ChatPanel() {
  const sheet = useRef<SheetHandle>(null);
  const [Panel, setPanel] = useState<typeof ChatSheet | null>(null);

  useEffect(() => {
    const open = () => {
      if (sheet.current) return sheet.current.open();
      // No connection: the ways to reach the office are already here.
      import("./ChatSheet").then((m) => setPanel(() => m.default)).catch(() => openAppointment());
    };
    window.addEventListener(OPEN_CHAT, open);
    return () => window.removeEventListener(OPEN_CHAT, open);
  }, []);

  const ready = useCallback(() => sheet.current?.open(), []);
  return Panel && <Panel handle={sheet} onReady={ready} />;
}
