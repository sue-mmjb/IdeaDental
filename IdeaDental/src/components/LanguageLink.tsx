"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { englishPath, localize, otherLang } from "@/lib/i18n";
import { strings } from "@/lib/strings";
import { Globe } from "./icons";
import { useShared } from "./LangProvider";

/**
 * Where the visitor is on the page: the #section they came to, or else the section at the top of
 * the screen. The pages of both languages give their sections the same ids.
 */
function place() {
  if (location.hash) return location.hash;
  let id = "";
  for (const section of document.querySelectorAll<HTMLElement>("section[id]")) {
    if (section.id !== "top" && section.getBoundingClientRect().top <= 120) id = section.id;
  }
  return id ? `#${id}` : "";
}

type Props = {
  className?: string;
  tabIndex?: number;
  /** The globe before the name. */
  icon?: boolean;
  /** The globe's classes, to show it only where there is room. */
  iconClassName?: string;
  /** Where to show the two-letter code ("ES") instead of the name, e.g. "lg:max-xl". */
  codeAt?: "lg:max-xl";
};

// Written out whole, so Tailwind finds the classes.
const CODE = { "lg:max-xl": { name: "lg:max-xl:hidden", code: "hidden lg:max-xl:inline" } };

/**
 * The language button: "Español" on an English page, "English" on a Spanish one. It is a real link
 * to the same page in the other language ("/faq" ↔ "/es/faq"), with hreflang and lang set, so it
 * works without JavaScript and screen readers say the name in its own language.
 *
 * The other language has its own root layout, so the browser loads that page afresh either way.
 * With JavaScript it also keeps the visitor's place: the same section, if they were part-way down.
 */
export default function LanguageLink({ className = "", tabIndex, icon = false, iconClassName = "", codeAt }: Props) {
  const to = otherLang(useShared().lang);
  const href = localize(englishPath(usePathname()), to);
  const words = strings[to].language;

  function go(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.location.assign(e.currentTarget.href + place());
  }

  return (
    <Link
      href={href}
      prefetch={false}
      hrefLang={to}
      lang={to}
      aria-label={words.label}
      onClick={go}
      tabIndex={tabIndex}
      data-language-link
      className={className}
    >
      {icon && <Globe className={`size-4 shrink-0 ${iconClassName}`} />}
      {codeAt ? (
        <>
          <span className={CODE[codeAt].name}>{words.name}</span>
          <span className={CODE[codeAt].code}>{words.code}</span>
        </>
      ) : (
        words.name
      )}
    </Link>
  );
}
