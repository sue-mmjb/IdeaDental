import Image from "next/image";
import type { Result } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { strings } from "@/lib/strings";

type Props = { result: Result; sizes: string; eager?: boolean; lang: Lang };

/** A before and after photo in a grid. A tap opens it full screen in the page's CaseViewer. */
export default function CasePhoto({ result: r, sizes, eager = false, lang }: Props) {
  const t = strings[lang].casePhoto;
  const name = t.name(r.treatment, r.timing);
  return (
    <button
      type="button"
      data-case={r.key}
      aria-haspopup="dialog"
      aria-label={t.enlarge(name)}
      className="group relative block aspect-[2/3] w-full cursor-zoom-in overflow-hidden rounded-card bg-surface"
    >
      <Image src={`/images/results/${r.key}.jpg`} alt={name} fill sizes={sizes} className="object-cover" loading={eager ? "eager" : "lazy"} />
      {/* In the bottom corner, over the photo's own black band, well away from the teeth. */}
      <span
        aria-hidden
        className="absolute bottom-2 left-2 grid size-7 place-items-center sm:size-8 rounded-full bg-white/90 text-night transition-colors group-hover:bg-primary group-hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="M15 15l5 5M10.5 8v5M8 10.5h5" />
        </svg>
      </span>
    </button>
  );
}
