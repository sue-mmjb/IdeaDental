"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { business } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { Phone, PriceTag } from "../icons";
import { useShared, useStrings } from "../LangProvider";
import type { SheetHandle } from "./PricingSheet";

// The price panel is not needed to show the page, so a phone does not download or run it up front.
const PricingSheet = dynamic(() => import("./PricingSheet"), { ssr: false });

/**
 * The phone and tablet bar: Call, Pricing and Request Appointment in one pill, one thumb away down
 * the whole page. Call dials, so it says "Call"; texting is in the panel the last button opens.
 * Call has 22% of the width, Pricing 24% and the appointment button the rest.
 *
 * The price panel loads once the page has settled, or as soon as a finger or the keyboard reaches
 * the Pricing button; a tap before then opens it the moment it arrives.
 */
const quiet =
  "flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-full text-[12px] font-medium leading-none text-white/90 transition-colors active:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white! sm:flex-row sm:gap-2 sm:text-[15px]";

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
        <div className="pointer-events-auto mx-auto grid max-w-[560px] grid-cols-[22fr_24fr_54fr] items-center rounded-full border border-white/20 bg-night/95 p-1 shadow-[0_12px_32px_-8px_rgba(0,32,46,0.6)] backdrop-blur-md">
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
            className="flex min-h-[52px] min-w-0 items-center justify-center whitespace-nowrap rounded-full bg-primary px-2 text-[clamp(13px,3.9vw,16px)] font-medium text-white transition-colors active:bg-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white!"
          >
            {t.request}
          </a>
        </div>
      </div>
      {load && <PricingSheet handle={sheet} onToggle={setOpen} onReady={ready} />}
    </>
  );
}
