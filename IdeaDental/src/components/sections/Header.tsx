"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { business, nav } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { duration, ease } from "@/lib/motion-tokens";
import { PrimaryButton } from "../ui";
import { Menu, Phone } from "../icons";

// The original logo file, not recompressed. Served as is, it skips the image loader, which is what
// normally adds the GitHub Pages sub-path, so that is added here.
const LOGO = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/logo.png`;

/**
 * The page header sits inside the hero. Once it scrolls away a slim bar slides in at the top
 * of the viewport and stays there, so the menu, the phone number and the appointment button
 * are one tap away from anywhere on the page instead of a scroll back to the top.
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  // true on the client only: the portal target (document.body) doesn't exist during SSR.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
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
  useGSAP(
    () => {
      const el = panel.current;
      if (!el) return;
      const links = el.querySelectorAll("[data-menu-item]");
      if (open) {
        gsap.set(el, { display: "flex" });
        gsap.fromTo(el, { autoAlpha: 0, yPercent: -4 }, { autoAlpha: 1, yPercent: 0, duration: duration.enter, ease: ease.out });
        gsap.fromTo(
          links,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: duration.enter, ease: ease.out, stagger: 0.04, delay: 0.05 },
        );
      } else {
        gsap.to(el, {
          autoAlpha: 0,
          yPercent: -4,
          duration: duration.collapse,
          ease: ease.in,
          onComplete: () => gsap.set(el, { display: "none" }),
        });
      }
    },
    { dependencies: [open, mounted] },
  );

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
      aria-label={open ? "Close menu" : "Open menu"}
      onClick={() => setOpen((o) => !o)}
      className={className}
    >
      <Menu open={open} />
    </button>
  );

  return (
    <header ref={bar} className="container-x relative pt-6 md:pt-8">
      <div data-hero-nav className="flex items-center justify-between gap-6 whitespace-nowrap border-b border-white/25 pb-5">
        <Link href="/" aria-label="Idea Dental home" className="shrink-0">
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
        <nav aria-label="Primary" className="hidden items-center gap-4 text-[14px] text-white/90 lg:flex xl:gap-7 xl:text-[15px]">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {/* Wrapper owns visibility: the button's own inline-flex would otherwise beat `hidden`. */}
          <span className="hidden sm:block">
            <PrimaryButton href="/#contact" data-appointment className="px-6 py-2.5 lg:max-xl:px-4 lg:max-xl:text-[14px]">
              Request an Appointment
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
              <div className="container-x flex h-14 items-center justify-between gap-4 whitespace-nowrap">
                <Link href="/" aria-label="Idea Dental home" className="shrink-0" tabIndex={stuck ? 0 : -1}>
                  <Image src={LOGO} alt="" width={476} height={176} unoptimized className="h-9 w-auto" />
                </Link>
                <nav aria-label="Primary, sticky" className="hidden items-center gap-3 text-[13px] text-ink/80 lg:flex xl:gap-6 xl:text-[14px]">
                  {nav.map((item) => (
                    <Link key={item.href} href={item.href} tabIndex={stuck ? 0 : -1} className="transition-colors hover:text-primary">
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="flex items-center gap-2">
                  <a
                    href={business.phoneHref}
                    data-appointment="desktop"
                    tabIndex={stuck ? 0 : -1}
                    aria-label={`Call or text ${business.phone}`}
                    className="hidden items-center gap-2 px-3 text-[14px] text-ink/80 transition-colors hover:text-primary sm:inline-flex lg:max-xl:px-1 lg:max-xl:text-[13px]"
                  >
                    <Phone className="size-4" />
                    {business.phone}
                  </a>
                  <PrimaryButton href="/#contact" data-appointment tabIndex={stuck ? 0 : -1} className="px-4 py-2 text-[14px] lg:max-xl:px-3.5 lg:max-xl:text-[13px]">
                    <span className="sm:hidden">Book</span>
                    <span className="hidden sm:inline">Request an Appointment</span>
                  </PrimaryButton>
                  {menuButton("grid size-10 place-items-center rounded-full border border-ink/30 text-ink lg:hidden")}
                </div>
              </div>
            </div>

            {/* Phone-only bottom bar: Call and Book stay one thumb away down the whole page. The left
                button dials, so it says "Call"; texting is in the panel the right button opens. */}
            <div
              aria-hidden={!stuck}
              className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md [transition:transform_.3s_cubic-bezier(.16,1,.3,1),visibility_.3s] lg:hidden ${
                stuck ? "translate-y-0" : "invisible translate-y-full"
              }`}
            >
              <div className="flex gap-2">
                <a
                  href={business.phoneHref}
                  tabIndex={stuck ? 0 : -1}
                  className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/40 px-3 py-3 text-[14px] font-medium text-white"
                >
                  <Phone className="size-4" /> Call
                </a>
                <PrimaryButton href="/#contact" data-appointment tabIndex={stuck ? 0 : -1} className="flex-1 whitespace-nowrap px-3 py-3 text-[14px]">
                  Request appointment
                </PrimaryButton>
              </div>
            </div>

            <div
              ref={panel}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-0 z-50 hidden flex-col bg-night px-5 pb-8 pt-24 text-white"
              style={{ visibility: "hidden" }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="absolute right-5 top-6 grid size-12 place-items-center rounded-full border border-white/30"
              >
                <Menu open />
              </button>
              <nav aria-label="Mobile" className="flex flex-col">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    data-menu-item
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-4 font-display text-[28px] font-semibold tracking-[-0.02em]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div data-menu-item className="mt-auto flex flex-col gap-3">
                <PrimaryButton href="/#contact" data-appointment onClick={() => setOpen(false)} className="py-4">
                  Request an Appointment
                </PrimaryButton>
                <a href={business.phoneHref} className="inline-flex items-center justify-center gap-2 py-3 text-white/80">
                  <Phone /> Call or text {business.phone}
                </a>
              </div>
            </div>
          </>,
          document.body,
        )}
    </header>
  );
}
