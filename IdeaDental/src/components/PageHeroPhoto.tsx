import Image from "next/image";

/**
 * A photo of the practice in the dark band at the top of an inner page. From tablet up it fills
 * the right-hand side, lightly tinted navy, and fades out towards the text; on a phone it sits
 * faintly behind the whole band. A fade along the top keeps the menu readable over it.
 *
 * The band needs `relative isolate overflow-hidden`. Decoration only: hidden from screen readers.
 */
export default function PageHeroPhoto({ src, position = "50% 50%" }: { src: string; position?: string }) {
  return (
    <div
      aria-hidden
      // The photo itself fades out towards the text (a mask, not a colour laid over it), so there
      // is no edge where it starts.
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-full md:w-[60%] md:[mask-image:linear-gradient(to_right,transparent,#000_58%)]"
    >
      <Image
        data-hero-photo
        src={src}
        alt=""
        fill
        preload
        sizes="(min-width: 768px) 60vw, 100vw"
        className="object-cover opacity-25 md:opacity-100"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 hidden bg-night/30 md:block" />
      <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-night/85 to-transparent" />
    </div>
  );
}
