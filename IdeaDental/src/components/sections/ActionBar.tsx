"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { openChat } from "@/lib/assistant";
import { business } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { Phone, PriceTag } from "../icons";
import { useShared, useStrings } from "../LangProvider";
import type { SheetHandle } from "./Sheet";

// The price panel is not needed to show the page, so a phone does not download or run it up front.
const PricingSheet = dynamic(() => import("./PricingSheet"), { ssr: false });

/**
 * The phone and tablet bar: Call, Pricing and Request Appointment in one pill, and the assistant
 * in a circle of its own beside it, one thumb away down the whole page. Call dials, so it says "Call"; texting is
 * in the panel the appointment button opens. Call has 22% of the pill, Pricing 24% and the
 * appointment button the rest: it stays the largest, on two lines only where one does not fit.
 *
 * The circle shows the assistant's own round logo (the picture from its CustomGPT account), so it looks
 * the same here as inside the chat. It is drawn whole, never cropped by the circle.
 *
 * The price panel loads once the page has settled, or as soon as a finger or the keyboard reaches
 * the Pricing button; a tap before then opens it the moment it arrives.
 */
const quiet =
  "flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-full text-[12px] font-medium leading-none text-white/90 transition-colors active:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white! sm:flex-row sm:gap-2 sm:text-[15px]";

const raised = "pointer-events-auto shadow-[0_12px_32px_-8px_rgba(0,32,46,0.6)]";
// Served as is, so the GitHub Pages sub-path is added here (as for the logo in Header.tsx).
const CHAT_LOGO = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/chat-logo.png`;

export default function ActionBar({ shown }: { shown: boolean }) {
  const { lang } = useShared();
  const t = useStrings().actionBar;
  const sheet = useRef<SheetHandle>(null);
  const [open, setOpen] = useState(false);
  const [load, setLoad] = useState(false);
  const waiting = useRef(false);
  const tabIndex = shown ? 0 : -1;

  useEffect(() => {
    if (!shown || load) return;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setLoad(true), { timeout: 5000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setLoad(true), 3000);
    return () => clearTimeout(id);
  }, [shown, load]);

  const ready = useCallback(() => {
    if (!waiting.current) return;
    waiting.current = false;
    sheet.current?.open();
  }, []);

  function openPrices() {
    if (sheet.current) return sheet.current.open();
    waiting.current = true;
    setLoad(true);
  }

  return (
    <>
      <div
        data-action-bar
        aria-hidden={!shown}
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] [transition:translate_.3s_cubic-bezier(.16,1,.3,1),visibility_.3s] motion-reduce:transition-none lg:hidden ${
          shown ? "translate-y-0" : "invisible translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-[600px] items-stretch gap-2">
          <div className={`grid min-w-0 flex-1 grid-cols-[22fr_24fr_54fr] items-center rounded-full border border-white/20 bg-night/95 p-1 backdrop-blur-md ${raised}`}>
            <a href={business.phoneHref} tabIndex={tabIndex} aria-label={t.callLabel(business.phone)} className={quiet}>
              <Phone className="size-5" />
              {t.call}
            </a>
            <button
              type="button"
              tabIndex={tabIndex}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="pricing-sheet"
              onPointerDown={() => setLoad(true)}
              onFocus={() => setLoad(true)}
              onClick={openPrices}
              className={`relative before:absolute before:left-0 before:top-1/2 before:h-7 before:w-px before:-translate-y-1/2 before:bg-white/25 ${quiet}`}
            >
              <PriceTag className="size-5" />
              {t.pricing}
            </button>
            {/* An ordinary link on purpose: AppointmentPanel catches the click, and next/link would also jump to #contact. */}
            <a
              href={localize("/#contact", lang)}
              data-appointment
              tabIndex={tabIndex}
              className="flex min-h-[52px] min-w-0 items-center justify-center text-balance rounded-full bg-primary px-1.5 text-center text-[clamp(13px,3.65vw,16px)] font-medium leading-[1.15] text-white transition-colors active:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white!"
            >
              {t.request}
            </a>
          </div>
          <button
            type="button"
            tabIndex={tabIndex}
            aria-haspopup="dialog"
            aria-label={t.chatLabel}
            onClick={openChat}
            className={`grid size-[62px] shrink-0 place-items-center overflow-hidden rounded-full border-2 border-night bg-white transition-transform active:scale-95 motion-reduce:transition-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${raised}`}
          >
            <Image src={CHAT_LOGO} alt="" width={52} height={52} unoptimized className="size-[52px]" />
          </button>
        </div>
      </div>
      {load && <PricingSheet handle={sheet} onToggle={setOpen} onReady={ready} />}
    </>
  );
}
