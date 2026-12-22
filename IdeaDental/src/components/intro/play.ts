import { EASE } from "@/lib/motion";
import { startMolar, type MolarMesh } from "./molar";

/**
 * Plays the opening scene on its cover (see Opening.tsx) and returns a function that ends it at
 * once. Returns nothing if this browser cannot draw it, or took so long to get ready that the cover
 * is already lifting (`late`).
 *
 * Everything that moves is a transform, an opacity or the 3D canvas; the page underneath is not
 * touched until the end, when its logo and headline arrive together with the scene leaving.
 */

/** The scene, in seconds. */
const LIT = [0.05, 1.0] as const;
const SPIN = [0.05, 2.25] as const;
const SHINE = [1.25, 2.15] as const;
const LOGO = [1.4, 2.15] as const;
const LEAVE = 3.1;
/** After the visitor has let go of the tooth, it stays this much longer. */
const LINGER = 2.6;
/** Moving the mouse over the tooth keeps it on stage this much longer, but not past `LATEST`. */
const INTEREST = 1.3;
const LATEST = 9;
const EXIT_MS = 850;

/** How the tooth stands when it comes to rest: a little from above and from the side. */
const REST = { x: 0.36, y: -0.5, z: 0.06 };

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const part = (t: number, [from, to]: readonly [number, number]) => clamp((t - from) / (to - from));
const gentle = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const settle = (t: number) => 1 - (1 - t) ** 3;

export function play(cover: HTMLElement, mesh: MolarMesh, late: () => boolean) {
  const page = document.documentElement;
  const find = <T extends HTMLElement>(name: string) => cover.querySelector<T>(`[data-${name}]`)!;
  const canvas = find<HTMLCanvasElement>("tooth");
  const [logo, skip, stars] = [find<HTMLImageElement>("logo"), find("skip"), find("stars")];
  const molar = startMolar(canvas, mesh);
  if (!molar) return null;
  const { draw, stop } = molar;
  if (late()) {
    stop();
    return null;
  }

  page.dataset.opening = "play";
  const listening = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, run: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(name, run, { signal: listening.signal, passive: true });

  // ---- The visitor: the mouse turns the tooth a little, dragging turns it all the way.
  const mouse = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const turned = { x: 0, y: 0, speed: 0 };
  let drag: { id: number; x: number; y: number; moved: number } | null = null;
  let leaveAt = LEAVE;

  on("pointermove", (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    if (!drag) {
      const box = canvas.getBoundingClientRect();
      const off = Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2);
      if (off < box.width * 0.36 && clock < LATEST) leaveAt = Math.max(leaveAt, clock + INTEREST);
    }
    if (!drag || drag.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    drag = { ...drag, x: e.clientX, y: e.clientY, moved: drag.moved + Math.hypot(dx, dy) };
    turned.y += dx * 0.011;
    turned.x = clamp(turned.x + dy * 0.006, -0.9, 0.9);
    turned.speed = dx * 0.011 * 60;
  });
  cover.addEventListener("pointerdown", (e) => {
    if (e.button === 0 && !skip.contains(e.target as Node)) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
  }, { signal: listening.signal });
  const letGo = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const played = drag.moved > 6;
    drag = null;
    if (played) leaveAt = Math.max(leaveAt, clock + LINGER);
    else if (e.type === "pointerup") leave();
  };
  on("pointerup", letGo);
  on("pointercancel", letGo);

  // ---- Straight to the site: Skip, scrolling down, or any key. Scrolling up is what brings the scene back.
  skip.addEventListener("click", () => leave(), { signal: listening.signal });
  on("wheel", (e) => {
    if (e.deltaY > 0) leave();
  });
  on("keydown", (e) => {
    if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) leave();
  });

  // ---- The scene.
  let clock = 0;
  let last = 0;
  let frame = 0;
  let detail = Math.min(devicePixelRatio || 1, 2);
  let slow = 0;
  let going = 0; // 0 on stage, up to 1 as it leaves

  function size() {
    const side = Math.round(canvas.clientWidth * detail);
    if (side && canvas.width !== side) canvas.width = canvas.height = side;
  }

  function paint(now: number) {
    frame = requestAnimationFrame(paint);
    const passed = last ? (now - last) / 1000 : 0.016;
    last = now;
    // The page underneath is still starting up: a held-up frame slows the scene, never skips it.
    const step = Math.min(passed, 0.05);
    clock += step;
    // A graphics card that cannot keep up gets a slightly softer picture instead of a jerky one.
    if (clock > 0.5 && passed > 0.03 && ++slow > 12 && detail > 0.75) {
      detail = Math.max(0.75, detail * 0.75);
      slow = 0;
    }
    size();

    const follow = 1 - Math.exp(-step * 5);
    eased.x += (mouse.x - eased.x) * follow;
    eased.y += (mouse.y - eased.y) * follow;
    if (!drag) {
      turned.y += turned.speed * step;
      turned.speed *= Math.exp(-step * 2.4);
      turned.x *= Math.exp(-step * 1.2);
    }
    cover.style.setProperty("--mx", eased.x.toFixed(4));
    cover.style.setProperty("--my", eased.y.toFixed(4));

    const spin = gentle(part(clock, SPIN));
    const near = settle(part(clock, [0, 1.6]));
    draw({
      x: REST.x * near + turned.x + eased.y * 0.2,
      y: REST.y - Math.PI * 2 * (1 - spin) + turned.y + eased.x * 0.62 + going * 1.3,
      z: REST.z + Math.sin(clock * 0.9) * 0.012,
      light: settle(part(clock, LIT)),
      sweep: part(clock, SHINE),
    });
    if (!going) {
      canvas.style.transform = `translate3d(${eased.x * 12}px, ${eased.y * 7 + Math.sin(clock * 1.3) * 5}px, 0) scale(${0.84 + 0.16 * near})`;
      // The stars float a little nearer than the tooth.
      stars.style.transform = `translate3d(${eased.x * 20}px, ${eased.y * 12 + Math.sin(clock * 1.3 - 0.5) * 6}px, 0)`;
      canvas.style.opacity = String(part(clock, [0, 0.45])); // out of the dark, not as a silhouette
      // The logo is uncovered from left to right, as the light passes.
      const seen = part(clock, LOGO);
      logo.style.opacity = seen ? "1" : "0";
      const edge = -20 + gentle(seen) * 140;
      logo.style.maskImage = seen < 1 ? `linear-gradient(100deg, #000 ${edge - 20}%, transparent ${edge}%)` : "";
      if (clock > leaveAt && !drag) leave();
    } else {
      going = Math.min(1, going + step / (EXIT_MS / 1000));
    }
  }

  // ---- Into the homepage.
  function leave() {
    if (going) return;
    going = 0.001;
    listening.abort();
    const hurry = clock < LOGO[1] ? 0.7 : 1;
    const time = { duration: EXIT_MS * hurry, easing: EASE.inOut, fill: "forwards" } as const;
    const runs: Animation[] = [];

    // The logo glides to its place in the menu, which waits for it.
    const home = document.querySelector<HTMLImageElement>("[data-hero-nav] img");
    const to = home?.getBoundingClientRect();
    if (home && to?.width && clock > LOGO[0]) {
      const from = logo.getBoundingClientRect();
      logo.style.maskImage = "";
      home.style.visibility = "hidden";
      runs.push(logo.animate([{ transform: "none" }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` }], time));
      runs[0].finished.catch(() => {}).then(() => (home.style.visibility = ""));
    } else {
      runs.push(logo.animate([{ opacity: 0 }], { ...time, duration: 200 }));
    }

    // The tooth slips away towards the smile in the photo and is gone before it gets there.
    const smile = smileInPhoto();
    const stage = canvas.getBoundingClientRect();
    const [dx, dy] = smile ? [smile.x - stage.left - stage.width / 2, smile.y - stage.top - stage.height / 2] : [innerWidth * 0.2, 0];
    const at = canvas.style.transform;
    runs.push(
      canvas.animate([{ transform: at, opacity: 1 }, { opacity: 0.85, offset: 0.35 }, { opacity: 0, offset: 0.82 }, { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.24)`, opacity: 0 }], time),
    );

    // The studio clears; the headline arrives from the left as it does.
    for (const el of cover.querySelectorAll<HTMLElement>(":scope > :not([data-tooth]):not([data-logo])"))
      runs.push(el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { ...time, duration: time.duration * 0.8 }));
    runs.push(cover.animate([{ backgroundColor: "#04182a" }, { backgroundColor: "#04182a00" }], { ...time, duration: time.duration * 0.8 }));
    cover.style.pointerEvents = "none";
    for (const el of document.querySelectorAll("[data-hero] h1, [data-hero] h1 ~ *"))
      el.animate([{ opacity: 0, transform: "translateX(-36px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: time.duration * 0.35, easing: EASE.out, fill: "backwards" });

    Promise.allSettled(runs.map((a) => a.finished)).then(end);
  }

  /** Where her smile is on screen: the hero photo is cropped to fit, so work it out from the crop. */
  function smileInPhoto() {
    const photo = document.querySelector<HTMLImageElement>("[data-hero-slide='0'] img");
    if (!photo?.naturalWidth) return null;
    const box = photo.getBoundingClientRect();
    const [w, h] = [2400, 1497];
    const zoom = Math.max(box.width / w, box.height / h);
    const [px, py] = getComputedStyle(photo).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    return { x: box.left + (box.width - w * zoom) * px + 0.53 * w * zoom, y: box.top + (box.height - h * zoom) * py + 0.46 * h * zoom };
  }

  function end() {
    cancelAnimationFrame(frame);
    listening.abort();
    stop();
    delete page.dataset.opening;
    document.querySelector<HTMLImageElement>("[data-hero-nav] img")?.style.removeProperty("visibility");
  }

  size();
  frame = requestAnimationFrame(paint);
  return end;
}
