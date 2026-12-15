"use client";

/* eslint-disable @next/next/no-img-element -- the pictures are data URLs made in the browser from
   the visitor's own photo; next/image has nothing to optimise and must not be sent them. */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { active, type Locale } from "./options";
import { prepare, region, simulate, type Frame } from "./photo";
import s from "./smile.module.css";

/**
 * Smile preview: a button that opens a dialog where a visitor picks a selfie, frames the mouth
 * and asks for an AI simulation of a treatment. Adds no section and no page length.
 *
 * Render it only when smileEnabled() is true (see provider.ts). Nothing is sent until the visitor
 * has ticked the consent box and presses Generate, and then only the framed square is sent.
 * Every generated picture carries the "AI simulation" label. Closing the dialog drops everything.
 *
 * Prototype by GPT-6.3 Astra (2026-12-16), adapted to this site. Real generation has not been
 * tested yet with either provider.
 */

const START_FRAME: Frame = { x: 50, y: 60, w: 44 };
/** Generated previews allowed per loaded photo. Keeps the cost of one visit bounded. */
const MAX_PREVIEWS = 3;
const SLIDE_MS = 4000;

type Photo = { canvas: HTMLCanvasElement; src: string };

export default function SmilePreview({
  locale = "en",
  appointment = "#contact",
  className = s.trigger,
}: {
  locale?: Locale;
  /** Where the dialog's appointment link goes. */
  appointment?: string;
  /** Classes for the launcher button; the default is the prototype's own pill. */
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!active.length) return null;
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {locale === "en" ? "Preview my smile" : "Explora tu sonrisa"}
        <small className={s.tag}>AI</small>
      </button>
      {open &&
        // On <body>, so the reveal and zoom transforms of the section around the button cannot touch it.
        createPortal(
          <Session locale={locale} appointment={appointment} close={() => setOpen(false)} />,
          document.body,
        )}
    </>
  );
}

function Session({ locale, appointment, close }: { locale: Locale; appointment: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const controller = useRef<AbortController | null>(null);

  const [lang, setLang] = useState(locale);
  /** "" while checking, then "openai", "gemini" or "off". */
  const [provider, setProvider] = useState("");
  const [consent, setConsent] = useState(false);
  const [gapConfirmed, setGapConfirmed] = useState(false);
  const [photo, setPhoto] = useState<Photo>();
  const [frame, setFrame] = useState(START_FRAME);
  /** Pictures by option id: the original and each generated simulation. */
  const [images, setImages] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState(active[0].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);

  const t = (en: string, es: string) => (lang === "en" ? en : es);
  const available = provider === "openai" || provider === "gemini";
  const choice = active.find((o) => o.id === selected)!;
  const slides = active.filter((o) => images[o.id]);
  const box = photo && region(photo.canvas, frame);
  const generated = Object.keys(images).filter((id) => id !== "original").length;
  /** Showing finished pictures, as opposed to framing the photo for the selected option. */
  const reviewing = generated > 0 && !!images[selected];

  // Open as a modal, lock the page behind it, and ask the server whether a provider is configured.
  useEffect(() => {
    const el = dialog.current!;
    const previousOverflow = document.body.style.overflow;
    const abort = new AbortController();
    controller.current = abort;
    el.showModal();
    document.body.style.overflow = "hidden";
    fetch("/api/smile-preview", { signal: abort.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((v) => setProvider(v.provider || "off"))
      .catch(() => {
        if (!abort.signal.aborted) setProvider("off");
      });
    return () => {
      abort.abort();
      el.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Slideshow: step through the finished pictures.
  useEffect(() => {
    if (!playing) return;
    const ids = active.filter((o) => images[o.id]).map((o) => o.id);
    if (ids.length < 2) return;
    const timer = setInterval(
      () => setSelected((current) => ids[(ids.indexOf(current) + 1) % ids.length]),
      SLIDE_MS,
    );
    return () => clearInterval(timer);
  }, [playing, images]);

  async function load(file?: File) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const canvas = await prepare(file);
      const src = canvas.toDataURL();
      setPhoto({ canvas, src });
      setImages(active.some((o) => !o.edit) ? { original: src } : {});
      setFrame(START_FRAME);
      setSelected(active[0].id);
      setGapConfirmed(false);
    } catch {
      setError("file");
    } finally {
      setBusy(false);
    }
  }

  const canGenerate =
    !!photo &&
    consent &&
    !!choice.edit &&
    !busy &&
    available &&
    !!box?.valid &&
    generated < MAX_PREVIEWS &&
    (selected !== "gap" || gapConfirmed);

  async function generate() {
    if (!canGenerate || !photo) return;
    setBusy(true);
    setError("");
    try {
      const result = await simulate(
        photo.canvas,
        frame,
        { option: selected, provider, consent: "yes", gap: gapConfirmed ? "yes" : "no" },
        controller.current!.signal,
      );
      setImages((v) => ({ ...v, [selected]: result }));
    } catch (e) {
      setError(e instanceof Error && e.message === "429" ? "limit" : "api");
    } finally {
      setBusy(false);
    }
  }

  function clearPhoto() {
    setPlaying(false);
    setPhoto(undefined);
    setImages({});
    setConsent(false);
    setGapConfirmed(false);
    setError("");
  }

  const disclaimer = t(
    "AI simulation. Results vary. A dental exam is needed to assess your options.",
    "Simulación con IA. Los resultados varían. Se requiere una evaluación dental.",
  );

  return (
    <dialog ref={dialog} className={s.modal} lang={lang} aria-labelledby="smile-title" onCancel={close}>
      <header>
        <strong>IDEA DENTAL</strong>
        <button type="button" onClick={() => setLang(lang === "en" ? "es" : "en")}>
          {t("Español", "English")}
        </button>
        <button type="button" onClick={close}>
          {t("Close & clear", "Cerrar y borrar")}
        </button>
      </header>

      <div className={s.grid}>
        <div className={s.stage}>
          {!photo ? (
            <div className={s.art}>
              <svg viewBox="0 0 240 180" aria-hidden>
                <path d="M20 60 Q120 176 220 60 Q120 124 20 60Z" fill="white" />
                <path d="M42 104 Q120 186 198 104" stroke="#007bb0" strokeWidth="3" fill="none" />
              </svg>
              {t("A smile starts here.", "Aquí empieza tu sonrisa.")}
            </div>
          ) : (
            <div
              className={s.picture}
              style={{
                aspectRatio: `${photo.canvas.width} / ${photo.canvas.height}`,
                width: `min(100%, calc(var(--height) * ${photo.canvas.width / photo.canvas.height}))`,
              }}
            >
              {(!reviewing || !images.original) && <img src={photo.src} alt={t("Input photo", "Foto de entrada")} />}
              {reviewing &&
                slides.map((o) => (
                  <img
                    key={o.id}
                    aria-hidden={o.id !== selected}
                    alt={o[lang]}
                    style={{ opacity: o.id === selected ? 1 : 0 }}
                    className={o.id === selected && playing ? s.zoom : ""}
                    src={images[o.id]}
                  />
                ))}
              {!reviewing && box && (
                <span
                  className={s.frame}
                  style={{
                    left: `${frame.x}%`,
                    top: `${frame.y}%`,
                    width: `${(100 * box.side) / photo.canvas.width}%`,
                    borderColor: box.valid ? "white" : "#de1809",
                  }}
                />
              )}
            </div>
          )}
          {photo && (
            <b>{reviewing && choice.edit ? t("AI simulation", "Simulación con IA") : t("Input photo", "Foto de entrada")}</b>
          )}
        </div>

        <section>
          <h2 id="smile-title">{t("Explore your smile", "Explora tu sonrisa")}</h2>
          <p>{disclaimer}</p>
          {!available && (
            <p role="status" className={s.note}>
              {provider
                ? t(
                    "AI unavailable. Local preview only. No photo will be sent.",
                    "IA no disponible. Solo vista local. No se enviará ninguna foto.",
                  )
                : t("Checking availability…", "Comprobando disponibilidad…")}
            </p>
          )}

          {!photo ? (
            <>
              <p>
                {t(
                  "Use a clear, front-facing smile. Show your teeth in even light. JPEG, PNG or WebP, up to 10 MB.",
                  "Sonríe de frente con los dientes visibles y luz uniforme. JPEG, PNG o WebP, hasta 10 MB.",
                )}
              </p>
              <label>
                <input
                  type="checkbox"
                  disabled={!provider || busy}
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  {t("I am 18 or older and this is my own photo. ", "Tengo al menos 18 años y esta foto es mía. ")}
                  {available
                    ? t(
                        "I consent to sending the framed square through Idea Dental to ",
                        "Autorizo el envío del recorte cuadrado por Idea Dental a ",
                      ) +
                      (provider === "openai" ? "OpenAI" : "Google Gemini") +
                      t(
                        " for AI editing when I select Generate. Provider retention rules apply.",
                        " para editarlo al pulsar Generar. Se aplican las políticas de conservación del proveedor.",
                      )
                    : t("I agree to preview it on this device.", "Acepto verla en este dispositivo.")}
                </span>
              </label>
              <input
                aria-label={t("Choose a selfie", "Elige una selfie")}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={!consent || busy || !provider}
                onChange={(e) => {
                  void load(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </>
          ) : (
            <>
              <div className={s.options}>
                {active.map((o) => (
                  <button
                    type="button"
                    key={o.id}
                    disabled={busy}
                    aria-pressed={o.id === selected}
                    onClick={() => {
                      setPlaying(false);
                      setSelected(o.id);
                      setError("");
                    }}
                  >
                    {o[lang]}
                  </button>
                ))}
              </div>

              {!reviewing && (
                <>
                  <p>
                    {t(
                      "Center your teeth in the oval. Only the square is sent when you generate.",
                      "Centra los dientes en el óvalo. Solo se envía el cuadrado al generar.",
                    )}
                  </p>
                  {(["x", "y", "w"] as const).map((k, i) => (
                    <label key={k}>
                      {[t("Horizontal", "Horizontal"), "Vertical", t("Size", "Tamaño")][i]}
                      <input
                        type="range"
                        disabled={busy}
                        min={k === "w" ? 12 : 5}
                        max={k === "w" ? 90 : 95}
                        value={frame[k]}
                        onChange={(e) => setFrame({ ...frame, [k]: Number(e.target.value) })}
                      />
                    </label>
                  ))}
                  {!box?.valid && (
                    <p>{t("Keep the square inside the photo.", "Mantén el cuadrado dentro de la foto.")}</p>
                  )}
                  {selected === "gap" && (
                    <label>
                      <input
                        type="checkbox"
                        checked={gapConfirmed}
                        disabled={busy}
                        onChange={(e) => setGapConfirmed(e.target.checked)}
                      />
                      <span>{t("One missing tooth gap is visible.", "Se ve el espacio de un diente ausente.")}</span>
                    </label>
                  )}
                  {choice.edit && (
                    <button type="button" className={s.primary} disabled={!canGenerate} onClick={generate}>
                      {generated >= MAX_PREVIEWS
                        ? t("Three previews reached", "Límite de tres vistas")
                        : t("Generate preview", "Generar vista previa")}
                    </button>
                  )}
                </>
              )}

              {reviewing && slides.length > 1 && (
                <button type="button" onClick={() => setPlaying(!playing)}>
                  {playing ? t("Pause", "Pausar") : t("Play slideshow", "Iniciar presentación")}
                </button>
              )}
              <button type="button" disabled={busy} onClick={clearPhoto}>
                {t("Clear photo", "Borrar foto")}
              </button>
            </>
          )}

          <div role="status">
            {busy
              ? t("Processing…", "Procesando…")
              : error === "file"
                ? t(
                    "Choose a valid, larger photo within the limit.",
                    "Elige una foto válida de mayor resolución dentro del límite.",
                  )
                : error === "limit"
                  ? t("Try again in ten minutes.", "Inténtalo en diez minutos.")
                  : error
                    ? t("No preview returned. Try again later.", "No se recibió la vista previa. Inténtalo más tarde.")
                    : ""}
          </div>
          <a href={appointment} onClick={close}>
            {t("Request an appointment", "Solicitar una cita")}
          </a>
        </section>
      </div>
    </dialog>
  );
}
