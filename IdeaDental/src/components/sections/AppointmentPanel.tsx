"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OPEN_APPOINTMENT } from "@/lib/appointment";
import { business, hours as englishHours } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { Clock, Phone, Pin } from "../icons";
import { useShared, useStrings } from "../LangProvider";

/**
 * One small panel behind every "Request an Appointment" button.
 *
 * Before, those buttons only scrolled to the Contact section at the foot of the page, where a
 * second button opened the messages app: two clicks and a long scroll, and on a computer the
 * second click often did nothing, because computers rarely have a texting app. Now the first
 * click offers the ways the office really books (text or call, per Dr. Vu: no web form), the
 * number to copy for anyone on a computer, today's hours and directions.
 *
 * How a button opts in: it carries data-appointment and keeps its ordinary link (to #contact, or
 * to tel: / sms:), so it still works with JavaScript off.
 *   data-appointment            always opens the panel
 *   data-appointment="desktop"  opens the panel on a computer; on a phone the link's own tel: or
 *                               sms: runs straight away, which is quicker there
 *
 * Built on the browser's own <dialog>: it keeps keyboard focus inside, closes on Escape and gives
 * focus back to the button that opened it. Nothing is sent anywhere and no booking is claimed.
 */

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const action = `inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-[15px] font-medium transition-colors ${focus}`;

/**
 * Today's row of the office hours, by the clock in Houston rather than the visitor's own. The day
 * is found in the English hours and shown from `hours`, the same list in the page's language.
 *
 * Saturdays are open only on the 2nd and 4th of the month (the hours note and the FAQ say so). On
 * any other Saturday today shows as closed, in the words the list already uses for a closed day,
 * so no wording is added or changed.
 */
function todayInHouston(hours: typeof englishHours) {
  const parts = new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", timeZone: "America/Chicago" }).formatToParts(new Date());
  const day = parts.find((p) => p.type === "weekday")?.value;
  const row = hours[englishHours.findIndex((h) => h.day === day)] ?? null;
  const week = Math.ceil(Number(parts.find((p) => p.type === "day")?.value) / 7);
  if (row && day === "Saturday" && week !== 2 && week !== 4) {
    const closed = hours[englishHours.findIndex((h) => h.time === "Closed")];
    if (closed) return { ...row, time: closed.time, note: "" };
  }
  return row;
}

export default function AppointmentPanel() {
  const { lang, hours } = useShared();
  const t = useStrings().appointment;
  const usual = t.message;
  const dialog = useRef<HTMLDialogElement>(null);
  const [today, setToday] = useState<(typeof hours)[number] | null>(null);
  const [copied, setCopied] = useState(false);
  /** What "Text us" starts from. It lists the treatments when the visitor came from the pricing panel. */
  const [message, setMessage] = useState(usual);

  useEffect(() => {
    const open = (text: string) => {
      const el = dialog.current;
      if (!el || typeof el.showModal !== "function") return;
      setToday(todayInHouston(hours));
      setCopied(false);
      setMessage(text);
      if (!el.open) el.showModal();
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const trigger = e.target instanceof Element ? e.target.closest("[data-appointment]") : null;
      if (!trigger || typeof dialog.current?.showModal !== "function") return;
      // A phone can text and call by itself: let its tel: or sms: link run.
      if (trigger.getAttribute("data-appointment") === "desktop" && window.matchMedia("(pointer: coarse)").matches) return;
      e.preventDefault();
      open(usual);
    };
    const onRequest = (e: Event) => open((e as CustomEvent<string | undefined>).detail ?? usual);
    document.addEventListener("click", onClick);
    window.addEventListener(OPEN_APPOINTMENT, onRequest);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_APPOINTMENT, onRequest);
    };
  }, [hours, usual]);

  const close = () => dialog.current?.close();

  async function copy() {
    try {
      await navigator.clipboard.writeText(business.phone);
      setCopied(true);
    } catch {
      // No clipboard access: the number is on screen to read.
    }
  }

  return (
    <dialog
      ref={dialog}
      data-appointment-panel
      aria-labelledby="appointment-title"
      // A click on the dimmed page around the panel lands on the dialog itself.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[min(100%-32px,460px)] rounded-card bg-paper p-0 text-ink opacity-100 shadow-[0_30px_80px_-20px_rgba(0,32,46,0.55)] transition-[opacity,translate] duration-300 ease-out backdrop:bg-night/60 backdrop:backdrop-blur-[2px] open:starting:translate-y-3 open:starting:opacity-0 motion-reduce:transition-none max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="relative p-6 pb-[max(24px,env(safe-area-inset-bottom))] sm:p-8">
        <p className="text-[12px] uppercase tracking-[0.14em] text-muted">{business.name} · Houston, TX</p>
        <h2 id="appointment-title" className="mt-2 pr-10 font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[28px]">
          {t.title}
        </h2>
        <p className="mt-2 text-left text-[15px] leading-relaxed text-muted">{t.intro}</p>

        <div className="mt-5 flex gap-2">
          <a
            href={`${business.smsHref}?&body=${encodeURIComponent(message)}`}
            onClick={close}
            className={`${action} bg-primary text-white hover:bg-primary-hover`}
          >
            {t.text}
          </a>
          <a href={business.phoneHref} onClick={close} className={`${action} border border-ink/30 text-ink hover:border-primary hover:text-primary`}>
            <Phone className="size-4" /> {t.call}
          </a>
        </div>

        {/* For anyone on a computer, where the two buttons above may have nothing to open. */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
          <div className="min-w-0">
            <p className="font-display text-[20px] font-semibold leading-tight tracking-[-0.01em]">{business.phone}</p>
            <p className="mt-0.5 text-left text-[12px] leading-snug text-muted">{t.computer}</p>
          </div>
          <button
            type="button"
            onClick={copy}
            aria-live="polite"
            className={`shrink-0 rounded-full border border-ink/25 px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-primary hover:text-primary ${focus}`}
          >
            {copied ? t.copied : t.copy}
          </button>
        </div>

        <ul className="mt-5 space-y-2.5 border-t border-line pt-4 text-[14px] leading-snug">
          {today && (
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="text-muted">{t.today(today.day)}</span>
                <span className="font-medium">{today.time}</span>
                {today.note && <span className="text-muted"> · {today.note}</span>}
              </span>
            </li>
          )}
          <li className="flex gap-2.5">
            <Pin className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              {business.address.line1}, {business.address.line2}
              <span className="text-muted"> · </span>
              <a href={business.mapsUrl} target="_blank" rel="noreferrer" className={`whitespace-nowrap text-primary underline-offset-4 hover:underline ${focus}`}>
                {t.directions}
              </a>
            </span>
          </li>
        </ul>
        <Link href={localize("/#contact", lang)} onClick={close} className={`mt-4 inline-block text-[13px] text-muted underline underline-offset-4 hover:text-primary ${focus}`}>
          {t.details}
        </Link>

        {/* Last in the page order so the panel opens with focus on "Text us"; first to the eye. */}
        <button
          type="button"
          aria-label={t.close}
          onClick={close}
          className={`absolute right-4 top-4 grid size-10 place-items-center rounded-full text-ink/60 transition-colors hover:bg-surface hover:text-ink sm:right-5 sm:top-5 ${focus}`}
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
