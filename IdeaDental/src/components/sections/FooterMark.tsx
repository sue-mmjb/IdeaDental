import type { CSSProperties } from "react";
import s from "./footer-mark.module.css";

/**
 * The logo, page-wide, pressed into the night background at the very foot of the site, with a
 * soft blue light behind it. Decoration only: the footer already carries the real logo with its
 * alt text, so this one is hidden from screen readers.
 *
 * The outline is public/images/logo-mark.svg, traced from the white logo by scripts/logo-mark.py.
 * The styles are in footer-mark.module.css.
 */
export default function FooterMark({ className = "" }: { className?: string }) {
  // The Pages build serves the site from a sub-path; a CSS file cannot know it, so the URL comes from here.
  const shape = `url("${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/logo-mark.svg")`;
  return (
    <div aria-hidden className={`${s.wrap} ${className}`}>
      <div className={s.mark} style={{ "--shape": shape } as CSSProperties}>
        <div className={s.glow} />
        <div className={`${s.shape} ${s.fill}`} />
        <div className={s.shape}>
          <div className={s.shade}>
            <div className={`${s.around} ${s.solid}`} />
          </div>
        </div>
        <div className={s.around}>
          <div className={s.rim}>
            <div className={`${s.shape} ${s.solid}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
