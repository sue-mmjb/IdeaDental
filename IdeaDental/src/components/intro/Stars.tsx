import type { CSSProperties } from "react";
import s from "./opening.module.css";

/**
 * The logo's two red stars, at the upper right of the 3D tooth as they are at the upper right of the
 * tooth in the logo. They sparkle: each lights up and throws thin rays that turn and fade, after a
 * GIF Sue chose (2026-12-23). They stay lit, and flare again if the visitor stays to play.
 *
 * Placed in percent of the tooth's frame; reach is how far the rays go, in the same measure, star
 * how big the star itself is in percent of that, at the moment it lights up, in seconds.
 */
const STARS = [
  { id: "large", x: 82.8, y: 18.5, reach: 25, star: 24, at: 1.45 },
  { id: "small", x: 74.4, y: 10.2, reach: 17, star: 25, at: 1.8 },
];

/** Four thin rays, bright at the heart and gone at the tips, each with a soft light around it. */
function Rays({ long, wide, className }: { long: number; wide: number; className: string }) {
  const cross = (w: number) => `M0-${long}L${w} 0 0 ${long}-${w} 0ZM-${wide} 0L0-${w} ${wide} 0 0 ${w}Z`;
  return (
    <svg viewBox="-100 -100 200 200" className={className}>
      <path d={cross(4.5)} fill="url(#ray)" opacity=".2" />
      <path d={cross(1.3)} fill="url(#ray)" />
    </svg>
  );
}

export default function Stars() {
  return (
    <div aria-hidden data-stars className={s.stars}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <radialGradient id="ray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".3" stopColor="#fff6f0" stopOpacity=".95" />
            <stop offset=".65" stopColor="#ffdccf" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffc2b0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ray-heart">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".18" stopColor="#fff" stopOpacity=".92" />
            <stop offset=".45" stopColor="#ffb9a3" stopOpacity=".34" />
            <stop offset="1" stopColor="#ff5a3c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="star-red" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="38">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".14" stopColor="#ffd9cd" />
            <stop offset=".4" stopColor="#f2402c" />
            <stop offset="1" stopColor="#e31b0c" />
          </radialGradient>
          <radialGradient id="star-glow">
            <stop offset="0" stopColor="#ff3a22" stopOpacity=".55" />
            <stop offset=".5" stopColor="#ff3a22" stopOpacity=".16" />
            <stop offset="1" stopColor="#ff3a22" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
      {STARS.map((star) => (
        <div key={star.id} className={s.star} style={{ "--x": `${star.x}%`, "--y": `${star.y}%`, "--reach": `${star.reach}%`, "--at": `${star.at}s` } as CSSProperties}>
          <svg viewBox="-100 -100 200 200" className={s.body}>
            <circle r="52" fill="url(#star-glow)" />
            {/* The star of the logo: a little taller than wide, with hollow sides. */}
            <path transform={`scale(${star.star / 38.5})`} d="M0-38.5C4-15 14-4.5 36 0 14 4.5 4 15 0 38.5-4 15-14 4.5-36 0-14-4.5-4-15 0-38.5Z" fill="url(#star-red)" />
          </svg>
          <div className={s.flare}>
            <Rays long={100} wide={80} className={s.turn} />
            <Rays long={62} wide={62} className={s.counter} />
            <svg viewBox="-100 -100 200 200">
              <circle r="30" fill="url(#ray-heart)" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
