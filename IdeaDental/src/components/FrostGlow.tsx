import s from "./frost-glow.module.css";

/**
 * The frosted blue glow: a quiet, atmospheric ombré behind a light section, so the flat paper bands
 * of the page get some depth without any new content or height. It replaced the smile-shaped curves
 * (Sue's brief, 2026-12-22): no rings, outlines or edges, only soft overlapping radial gradients in
 * the brand's powder blues at 10–20% strength, blending into the warm off-white.
 *
 * Three glows per section, each slowly fading between powder blue and almost nothing and drifting
 * a little, on its own clock (20, 26 and 32 seconds, starting 0, 7 and 13 seconds apart). Only
 * opacity and position change, so the browser never redraws them; with "reduce motion" they stay
 * still. Content in front stays still and sharp.
 *
 *   services    gathered towards the upper right
 *   technology  towards the right, with a smaller glow at the lower left
 *   soft        lighter and more spread out, for text: the FAQ, Contact and inner pages
 *
 * The section needs `relative isolate`, so the glow sits above its colour and below everything
 * else. Decoration only: hidden from screen readers and never takes a click.
 */
export default function FrostGlow({ variant = "soft" }: { variant?: "services" | "technology" | "soft" }) {
  return (
    <div aria-hidden className={`${s.glow} ${s[variant]}`}>
      <span className={s.a} />
      <span className={s.b} />
      <span className={s.c} />
    </div>
  );
}
