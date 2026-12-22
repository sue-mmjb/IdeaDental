"use client";

import { useEffect, useRef } from "react";

/**
 * The assistant's card. It sits beside the FAQ list, where a reader who did not find their
 * question is already looking.
 *
 * CustomGPT's embed writes its own tree into #customgpt_chat, so the script is appended after
 * mount rather than rendered as JSX: React must not own, re-render or tear down that subtree.
 * It is fetched as the reader approaches the card, so it never slows the top of the page down.
 * The ref guard keeps it to one injection under React's double-invoked effects in development.
 * The frame is 500px from the start, the height the assistant gives itself, so nothing below it
 * moves when it arrives and the card never collapses if it does not.
 */
const EMBED = {
  src: "https://cdn.customgpt.ai/js/embed.js",
  div_id: "customgpt_chat",
  p_id: "8618",
  p_key: "f283d26df2bbb2ebd89c714ef5a70579",
};

function load() {
  const script = document.createElement("script");
  script.src = EMBED.src;
  script.defer = true;
  script.setAttribute("div_id", EMBED.div_id);
  script.setAttribute("p_id", EMBED.p_id);
  script.setAttribute("p_key", EMBED.p_key);
  document.body.appendChild(script);
}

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
        load();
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
      className="overflow-hidden rounded-card border md:[--rise:240px] border-line bg-white text-left shadow-[0_2px_4px_rgba(15,42,51,0.04),0_18px_40px_-16px_rgba(15,42,51,0.22)]"
    >
      <div id={EMBED.div_id} className="min-h-[500px]" />
    </div>
  );
}
