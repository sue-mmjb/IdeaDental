import { useId } from "react";
import s from "./smile-wave.module.css";

/**
 * The "smile wave": a quiet background of wide curves shaped like a smile, so the flat paper
 * bands of the page get some depth without any new content or height. Three translucent
 * surfaces, one over the other, each with a lit upper edge.
 *
 * It hangs from the top of a section, fades out further down, sits behind the content and never
 * takes a click. The section needs `relative isolate`, so the wave stays above the section's
 * colour and below everything else.
 * The curves drift a few pixels over half a minute; with "reduce motion" set they stay still.
 * Decoration only: hidden from screen readers. Styles and colours are in smile-wave.module.css.
 */

// Each curve is one smile: high at both sides of the page, lowest near the middle.
const SURFACES = [
  { d: "M-120 30C260 420 1080 500 1560 90V900H-120Z", tone: s.mist, drift: s.driftA },
  { d: "M-120 250C340 560 980 640 1560 210V900H-120Z", tone: s.pearl, drift: s.driftB },
  { d: "M-120 420C420 720 1100 730 1560 380V900H-120Z", tone: s.ice, drift: s.driftC },
];

export default function SmileWave({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <div aria-hidden className={`${s.wave} ${className}`}>
      {SURFACES.map((layer, i) => (
        <svg key={i} viewBox="0 0 1440 800" preserveAspectRatio="xMidYMin slice" className={`${s.layer} ${layer.tone} ${layer.drift}`}>
          <defs>
            {/* Lit from the left: each surface is a little stronger there. */}
            <linearGradient id={`${id}-${i}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" className={s.lit} />
              <stop offset="1" className={s.dim} />
            </linearGradient>
          </defs>
          <path d={layer.d} fill={`url(#${id}-${i})`} />
          {/* The same curve without its fill below: the lit upper edge. */}
          <path d={layer.d.split("V")[0]} className={s.edge} vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}
