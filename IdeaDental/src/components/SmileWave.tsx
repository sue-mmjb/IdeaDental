import { useId } from "react";
import s from "./smile-wave.module.css";

/**
 * The "smile wave": a quiet background of wide curves shaped like a smile, so the flat paper
 * bands of the page get some depth without any new content or height. Three translucent washes
 * of powder blue, one over the other, softly blurred so none of them has an edge.
 *
 * It hangs from the top of a section, fades out further down, sits behind the content and never
 * takes a click. The section needs `relative isolate`, so the wave stays above the section's
 * colour and below everything else.
 * The curves drift a few pixels over half a minute and  slowly shift between shades of light
 * blue (Sue, 2026-12-21; shades and timing designed by Astra): each curve has a second copy in another shade that fades in and out over
 * it. Only opacity and position change, which the browser does without redrawing the blurred
 * curves. With "reduce motion" set they stay still, in their first shade.
 * Decoration only: hidden from screen readers. Styles and colours are in smile-wave.module.css.
 */

// Each curve is one smile: high at both sides of the page, lowest near the middle.
// `shift`: the second shade it fades to and back, and the timing of that fade.
const SURFACES = [
  { d: "M-120 30C260 420 1080 500 1560 90V900H-120Z", tone: s.mist, drift: s.driftA, shift: `${s.sky} ${s.shiftA}` },
  { d: "M-120 250C340 560 980 640 1560 210V900H-120Z", tone: s.pearl, drift: s.driftB, shift: `${s.frost} ${s.shiftB}` },
  { d: "M-120 420C420 720 1100 730 1560 380V900H-120Z", tone: s.ice, drift: s.driftC, shift: `${s.deep} ${s.shiftC}` },
];

export default function SmileWave({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <div aria-hidden className={`${s.wave} ${className}`}>
      {SURFACES.flatMap((layer, i) =>
        // The curve in its own shade, then the same curve in its second shade on top, moving with it.
        [layer.tone, layer.shift].map((tone, k) => (
          <svg key={`${i}-${k}`} viewBox="0 0 1440 800" preserveAspectRatio="xMidYMin slice" className={`${s.layer} ${tone} ${layer.drift}`}>
            <defs>
              {/* Fullest in the middle of the page, fading towards both sides. */}
              <linearGradient id={`${id}-${i}-${k}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" className={s.side} />
                <stop offset="0.5" className={s.centre} />
                <stop offset="1" className={s.side} />
              </linearGradient>
            </defs>
            <path d={layer.d} fill={`url(#${id}-${i}-${k})`} />
          </svg>
        )),
      )}
    </div>
  );
}
