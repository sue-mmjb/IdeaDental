/**
 * The assistant that answers questions (CustomGPT). It shows in two places: a card beside the
 * questions on the homepage (AskIdeaDental.tsx) and the panel behind the Chat button of the phone
 * bar (ChatPanel.tsx).
 *
 * Its embed script writes its own tree into the element with the id it is given, so it is added by
 * hand rather than rendered: React must not own, re-render or tear down that subtree. Nothing is
 * fetched from CustomGPT before one of the two asks for it.
 */
const EMBED = {
  src: "https://cdn.customgpt.ai/js/embed.js",
  p_id: "8618",
  p_key: "f283d26df2bbb2ebd89c714ef5a70579",
};
/** After this long without an answer, say so and offer the phone instead (milliseconds). */
const PATIENCE = 15_000;

/**
 * Puts the assistant into the element with this id, once. `onState` hears "ready" when it can be
 * used, or "failed"; a slow one may still become ready after that. Only when the script itself did
 * not arrive does calling this again try again.
 */
export function loadAssistant(id: string, onState?: (state: "ready" | "failed") => void) {
  const box = document.getElementById(id);
  if (!box || document.querySelector(`script[div_id="${id}"]`)) return;
  const late = window.setTimeout(() => onState?.("failed"), PATIENCE);

  const watch = new MutationObserver(() => {
    const frame = box.querySelector("iframe");
    if (!frame) return;
    watch.disconnect();
    frame.addEventListener(
      "load",
      () => {
        window.clearTimeout(late);
        onState?.("ready");
      },
      { once: true },
    );
  });
  watch.observe(box, { childList: true, subtree: true });

  const script = document.createElement("script");
  script.src = EMBED.src;
  script.defer = true;
  script.setAttribute("div_id", id);
  script.setAttribute("p_id", EMBED.p_id);
  script.setAttribute("p_key", EMBED.p_key);
  script.onerror = () => {
    window.clearTimeout(late);
    watch.disconnect();
    script.remove();
    onState?.("failed");
  };
  document.body.appendChild(script);
}

/** Opens the chat panel from anywhere (ChatPanel.tsx listens). */
export const OPEN_CHAT = "idea-dental:chat";
export const openChat = () => window.dispatchEvent(new Event(OPEN_CHAT));
