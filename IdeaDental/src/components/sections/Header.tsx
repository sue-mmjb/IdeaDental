"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { business } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { hidePanel, showPanel } from "@/lib/motion";
import { PrimaryButton } from "../ui";
import { Menu, Phone } from "../icons";
import { useShared, useStrings } from "../LangProvider";
import LanguageLink from "../LanguageLink";
import ActionBar from "./ActionBar";

// The original logo file, not recompressed. Served as is, it skips the image loader, which is what
// normally adds the GitHub Pages sub-path, so that is added here.
const LOGO = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/logo.png`;

/**
 * The page header sits inside the hero. Once it scrolls away a slim bar slides in at the top
 * of the viewport and stays there, so the menu, the phone number and the appointment button
 * are one tap away from anywhere on the page instead of a scroll back to the top.
 *
 * Both carry the language button (LanguageLink), beside the menu button on a phone, so it is never
 * only inside the menu. Below 360px it drops its outline and some space, so the logo, the
 * appointment button and the menu button keep theirs. Beside the full menu (from 1024px) it is a
 * plain link like the menu's own; up to 1280px, where the menu only just fits, it shows "ES" / "EN"
 * with the globe, the menu is set as in the slim bar, and the slim bar's phone shows its icon only.
 */
export default function Header() {
  const { lang, nav } = useShared();
  const t = useStrings().header;
  const home = localize("/", lang);
  const contact = localize("/#contact", lang);
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  // true on the client only: the portal target (document.body) doesn't exist during SSR.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const onHome = usePathname().replace(/(.)\/$/, "$1") === home;
  const bar = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // The sticky bar shows while the in-hero header is out of view.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Menu open/close: panel slides with house eases; links follow on open.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (open) showPanel(el, el.querySelectorAll("[data-menu-item]"));
    else hidePanel(el);
  }, [open, mounted]);

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const menuButton = (className: string, ref?: typeof toggle) => (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? t.closeMenu : t.openMenu}
      onClick={() => setOpen((o) => !o)}
      className={className}
    >
      <Menu open={open} />
    </button>
  );

  return (
    <header ref={bar} className="container-x relative pt-6 md:pt-8">
      <div data-hero-nav className="flex items-center justify-between gap-6 whitespace-nowrap border-b border-white/25 pb-5 max-[359px]:gap-2 lg:max-xl:gap-4">
        <Link href={home} aria-label={t.home} className="shrink-0">
          {/* Straight on the photo, larger, with a soft shadow so the blue letters and grey tooth lift off the scrim. */}
          <Image
            src={LOGO}
            alt="Idea Dental"
            width={476}
            height={176}
            unoptimized
            className="h-14 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] md:h-16"
            preload
          />
        </Link>
        <nav aria-label={t.primaryNav} className="hidden items-center gap-3 text-[13px] text-white/90 lg:flex xl:gap-7 xl:text-[15px]">
          {nav.map((item) => (
            <Link key={item.href} href={localize(item.href, lang)} className="transition-colors hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 max-sm:gap-2">
          <LanguageLink
            icon
            iconClassName="max-sm:hidden xl:hidden"
            codeAt="lg:max-xl"
            className="inline-flex h-12 min-w-11 items-center justify-center gap-2 rounded-full border border-transparent px-1 text-[14px] font-medium text-white transition-colors min-[360px]:max-lg:border-white/30 min-[360px]:max-lg:px-3.5 min-[360px]:max-lg:hover:border-white sm:max-lg:px-4 lg:gap-1.5 lg:text-white/90 lg:hover:text-white xl:text-[15px]"
          />
          {/* Wrapper owns visibility: the button's own inline-flex would otherwise beat `hidden`. */}
          <span className="hidden sm:block">
            <PrimaryButton href={contact} data-appointment className="px-6 py-2.5 lg:bg-white lg:text-night lg:hover:bg-[#dcf0f9] lg:max-xl:px-4 lg:max-xl:text-[14px]">
              {t.request}
            </PrimaryButton>
          </span>
          {menuButton("grid size-12 place-items-center rounded-full border border-white/30 text-white lg:hidden", toggle)}
        </div>
      </div>

      {mounted &&
        createPortal(
          <>
            {/* Sticky bar: slides in once the hero header has scrolled away. */}
            <div
              aria-hidden={!stuck}
              className={`fixed inset-x-0 top-0 z-40 border-b border-line bg-paper/95 text-ink backdrop-blur-md [transition:transform_.3s_cubic-bezier(.16,1,.3,1),visibility_.3s] ${
                stuck ? "translate-y-0" : "invisible -translate-y-full"
              }`}
            >
              <div className="container-x flex h-14 items-center justify-between gap-2 whitespace-nowrap min-[360px]:gap-4">
                <Link href={home} aria-label={t.home} className="shrink-0" tabIndex={stuck ? 0 : -1}>
                  <Image src={LOGO} alt="" width={476} height={176} unoptimized className="h-9 w-auto" />
                </Link>
                <nav aria-label={t.stickyNav} className="hidden items-center gap-3 text-[13px] text-ink/80 lg:flex xl:gap-6 xl:text-[14px]">
                  {nav.map((item) => (
                    <Link key={item.href} href={localize(item.href, lang)} tabIndex={stuck ? 0 : -1} className="transition-colors hover:text-primary">
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="flex items-center gap-1 min-[360px]:gap-2">
                  <LanguageLink
                    icon
                    iconClassName="max-sm:hidden xl:hidden"
                    codeAt="lg:max-xl"
                    tabIndex={stuck ? 0 : -1}
                    className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-1 text-[14px] font-medium text-ink/80 transition-colors hover:text-primary min-[360px]:px-2 sm:max-lg:px-3 lg:max-xl:text-[13px]"
                  />
                  <a
                    href={business.phoneHref}
                    data-appointment="desktop"
                    tabIndex={stuck ? 0 : -1}
                    aria-label={t.callOrText(business.phone)}
                    className="hidden items-center gap-2 px-3 text-[14px] text-ink/80 transition-colors hover:text-primary sm:inline-flex lg:max-xl:size-11 lg:max-xl:justify-center lg:max-xl:px-0"
                  >
                    <Phone className="size-4" />
                    <span className="lg:max-xl:hidden">{business.phone}</span>
                  </a>
                  <PrimaryButton href={contact} data-appointment tabIndex={stuck ? 0 : -1} className="px-4 py-2 text-[14px] max-[359px]:px-3 lg:max-xl:px-3.5 lg:max-xl:text-[13px]">
                    <span className="sm:hidden">{t.book}</span>
                    <span className="hidden sm:inline">{t.request}</span>
                  </PrimaryButton>
                  {menuButton("grid size-10 place-items-center rounded-full border border-ink/30 text-ink lg:hidden")}
                </div>
              </div>
            </div>

            {/* Call, Pricing and Request Appointment at the foot of the screen. The home hero has its own
                buttons there, so the bar waits until it is scrolled; other pages have it from the start. */}
            <ActionBar shown={stuck || !onHome} />

            <div
              ref={panel}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label={t.menu}
              className="fixed inset-0 z-50 hidden flex-col bg-night px-5 pb-8 pt-24 text-white"
              style={{ visibility: "hidden" }}
            >
              <button
                type="button"
                aria-label={t.closeMenu}
                onClick={() => setOpen(false)}
                className="absolute right-5 top-6 grid size-12 place-items-center rounded-full border border-white/30"
              >
                <Menu open />
              </button>
              <nav aria-label={t.mobileNav} className="flex flex-col">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    data-menu-item
                    href={localize(item.href, lang)}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-4 font-display text-[28px] font-semibold tracking-[-0.02em]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div data-menu-item className="mt-auto flex flex-col gap-3">
                <PrimaryButton href={contact} data-appointment onClick={() => setOpen(false)} className="py-4">
                  {t.request}
                </PrimaryButton>
                <a href={business.phoneHref} className="inline-flex items-center justify-center gap-2 py-3 text-white/80">
                  <Phone /> {t.callOrText(business.phone)}
                </a>
                <LanguageLink icon className="inline-flex min-h-11 items-center justify-center gap-2 text-white/80 transition-colors hover:text-white" />
              </div>
            </div>
          </>,
          document.body,
        )}
    </header>
  );
}
