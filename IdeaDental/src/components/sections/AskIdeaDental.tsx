"use client";

import { useEffect, useRef } from "react";
import { loadAssistant } from "@/lib/assistant";

/**
 * The assistant's card. It sits beside the FAQ list, where a reader who did not find their
 * question is already looking.
 *
 * The assistant (lib/assistant.ts) is fetched as the reader approaches the card, so it never slows
 * the top of the page down. The ref guard keeps it to one under React's double-invoked effects in
 * development.
 * The frame is 500px from the start, the height the assistant gives itself, so nothing below it
 * moves when it arrives and the card never collapses if it does not.
 */
const BOX = "customgpt_chat";

export default function AskIdeaDental() {
  const injected = useRef(false);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const near = card.current;
    if (!near || injected.current) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || injected.current) return;
        injected.current = true;
        watch.disconnect();
        loadAssistant(BOX);
      },
      { rootMargin: "1200px 0px" },
    );
    watch.observe(near);
    return () => watch.disconnect();
  }, []);

  return (
    <div
      ref={card}
      id="ask"
      data-reveal
      className="overflow-hidden rounded-card border border-line bg-white text-left shadow-[0_2px_4px_rgba(15,42,51,0.04),0_18px_40px_-16px_rgba(15,42,51,0.22)]"
    >
      <div id={BOX} className="min-h-[500px]" />
    </div>
  );
}
