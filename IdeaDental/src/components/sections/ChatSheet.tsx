"use client";

import { useState } from "react";
import { loadAssistant } from "@/lib/assistant";
import { business } from "@/lib/content";
import { ChatBubble, Phone } from "../icons";
import { useStrings } from "../LangProvider";
import Sheet, { focus, Grip, SheetTitle, useSheet, type SheetProps } from "./Sheet";

/**
 * The assistant as a panel that slides up over the page, behind the Chat button of the phone bar.
 * It is the same assistant as the card beside the homepage questions, with the same words.
 *
 * Closing only hides it: opening it again finds the conversation where it was. Appointments are
 * made by text or phone, so both are always one tap away under the chat.
 */
const ID = "chat-sheet";
const BOX = "customgpt_sheet";

type State = "loading" | "ready" | "failed";

export default function ChatSheet(sheet: Pick<SheetProps, "handle" | "onReady">) {
  const [state, setState] = useState<State>("loading");
  return (
    <Sheet
      id={ID}
      {...sheet}
      tall
      onToggle={(open) => {
        if (!open || state === "ready") return;
        setState("loading");
        loadAssistant(BOX, setState);
      }}
    >
      <Chat state={state} />
    </Sheet>
  );
}

const way = `inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-ink/30 px-4 text-[15px] font-medium text-ink ${focus}`;

function Chat({ state }: { state: State }) {
  const { typing } = useSheet();
  const { chat: t, faq, appointment } = useStrings();
  return (
    <>
      <div className="shrink-0 px-5 pb-3 short:pb-1">
        <Grip />
        <div className="short:flex short:items-center short:justify-between">
          <SheetTitle id={ID} closeLabel={t.close}>
            {t.title}
          </SheetTitle>
        </div>
        <p className={`text-[14px] leading-snug text-muted [@media(max-height:600px)]:hidden ${typing ? "hidden" : ""}`}>{faq.askBody}</p>
      </div>

      {/* The assistant gives itself a height of 500px; here it fills the panel (and globals.css hides its
          coloured strip until there is a button in it). */}
      <div className="relative min-h-0 flex-1 border-t border-line bg-white">
        <div id={BOX} className="h-full overflow-hidden [&>div]:h-full!" />
        {state !== "ready" && (
          <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-white px-8 text-center text-[16px] text-muted">
            {state === "loading" && (
              <span aria-hidden className="size-8 rounded-full border-2 border-primary/20 border-t-primary motion-safe:animate-spin" />
            )}
            {t[state]}
          </div>
        )}
      </div>

      {/* Out of the way while the keyboard is up, so the conversation has the room. */}
      <div className={`shrink-0 gap-2.5 border-t border-line bg-paper px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 short:hidden ${typing ? "hidden" : "flex"}`}>
        <a href={business.smsHref} className={way}>
          <ChatBubble className="size-[18px]" />
          {appointment.text}
        </a>
        <a href={business.phoneHref} className={way}>
          <Phone className="size-[18px]" />
          {appointment.call}
        </a>
      </div>
    </>
  );
}
