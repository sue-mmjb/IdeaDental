import { ROOM } from "./gate";
import { startMolar, type MolarMesh } from "./molar";

/**
 * Plays the scene at the top of the homepage (see Opening.tsx) and returns a function that ends it.
 * Returns nothing if this browser cannot draw it, or took so long to get ready that the scene is
 * already lifting (`late`).
 *
 * Two things move it: a clock, for the entrance, and `along`, how far the visitor has scrolled
 * through it. Everything that moves is a transform, an opacity or the 3D canvas.
 */

type Stage = {
  cover: HTMLElement;
  hero: HTMLElement;
  /** The hero's holder: taller than the hero by the stretch that is scrolled through. */
  track: HTMLElement;
  /** Without the entrance: straight to the headline with the tooth beside it. */
  seen: boolean;
  late: () => boolean;
  /** Called when the photo is covered, and when it is free again. */
  covers: (on: boolean) => void;
  /** Called if the scene cannot go on. */
  over: () => void;
};

/** The entrance, in seconds. */
const LIT = [0.05, 1.0] as const;
const SPIN = [0.05, 2.25] as const;
const SHINE = [1.25, 2.15] as const;
const LOGO = [1.4, 2.15] as const;
/** Left alone this long, the headline comes in by itself, over GLIDE seconds. */
const LEAVE = 2.9;
const GLIDE = 1.5;
/** After scrolling a little, or letting go of the tooth, it waits this much longer. */
const LINGER = { scroll: 0.9, drag: 2.4 };
/** With the mouse still for this long, the tooth comes to rest and nothing is drawn any more. */
const REST_AFTER = 7;

/** `along`: at 0 the tooth alone, at HEADLINE the tooth beside the headline, at 1 the photo. */
const HEADLINE = 0.5;
const ASIDE = [0, HEADLINE] as const;
const THROUGH = [HEADLINE, 0.95] as const;

/** How the tooth stands when it comes to rest: a little from above and from the side. */
const REST = { x: 0.36, y: -0.5, z: 0.06 };
/** Its size beside the headline, where there is room, and where its middle is in the hero (opening.module.css). */
const BESIDE = 0.86;
const MIDDLE = 0.47;

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const part = (t: number, [from, to]: readonly [number, number]) => clamp((t - from) / (to - from));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const gentle = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const soft = (t: number) => t * t * (3 - 2 * t);
const settle = (t: number) => 1 - (1 - t) ** 3;

export function play({ cover, hero, track, seen, late, covers, over }: Stage, mesh: MolarMesh) {
  const page = document.documentElement;
  const find = <T extends HTMLElement>(name: string, within = cover) => within.querySelector<T>(name)!;
  const canvas = find<HTMLCanvasElement>("[data-tooth]");
  const [studio, pool, mark, dust, bokeh] = ["studio", "pool", "mark", "dust", "bokeh"].map((n) => find(`[data-${n}]`));
  const [logo, skip] = [find<HTMLImageElement>("[data-logo]"), find("[data-skip]")];
  const menuLogo = find<HTMLImageElement>("[data-hero-nav] img", hero);
  const headline = find("h1", hero);
  const words = [...find("[data-hero-words]", hero).firstElementChild!.children] as HTMLElement[];
  const photos = find("[data-hero-slide]", hero).parentElement!;
  const molar = startMolar(canvas, mesh);
  if (!molar) return null;
  const { draw, stop } = molar;
  if (late()) {
    stop();
    return null;
  }

  page.dataset.opening = "play";
  const listening = new AbortController();
  const { signal } = listening;
  const on = <K extends keyof WindowEventMap>(name: K, run: (e: WindowEventMap[K]) => void) => window.addEventListener(name, run, { signal, passive: true });

  // ---- Where things are. Measured when the window changes, not on every frame.
  const room = { wide: 1, high: 1, run: 1, side: 1, logo: { x: 0, y: 0, w: 1 }, menu: { x: 0, y: 0, w: 1 }, beside: { x: 0, size: BESIDE } };
  function measure() {
    const box = hero.getBoundingClientRect();
    const menu = menuLogo.getBoundingClientRect();
    // How far the headline's own letters reach, not its box. It is moved while it comes in: count
    // from where it will stand.
    const shift = new DOMMatrix(getComputedStyle(words[0]).transform).e;
    const ends = [...headline.children].flatMap((line) => {
      const letters = document.createRange();
      letters.selectNodeContents(line);
      return [...letters.getClientRects()].map((r) => r.right);
    });
    const reach = Math.max(0, ...ends) - box.left - shift;
    room.wide = box.width;
    room.high = box.height;
    room.run = Math.max(1, track.offsetHeight - hero.offsetHeight);
    room.side = canvas.offsetWidth;
    room.logo = { x: logo.offsetLeft, y: logo.offsetTop, w: logo.offsetWidth };
    room.menu = { x: menu.left - box.left, y: menu.top - box.top, w: menu.width };
    // Beside the headline: its roots clear of the longest line, its crown clear of the edge.
    const size = clamp((box.width - reach) / (room.side * 0.53), 0.5, BESIDE);
    const width = room.side * size;
    room.beside = { size, x: Math.min(Math.max(box.width * 0.8, reach + width * 0.24), box.width - width * 0.29) };
  }

  // ---- The scene.
  let clock = seen ? SPIN[1] : 0; // the entrance
  let shown = 0; // seconds since the tooth came up
  let last = 0;
  let frame = 0;
  let idle = 0;
  let sway = 1;
  let leaveAt = LEAVE;
  let auto = seen ? 1 : 0; // how far the headline has come in by itself
  let scrolled = 0; // 0 to 1 through the stretch, following the page smoothly
  let detail = Math.min(devicePixelRatio || 1, 2);
  let slow = 0;
  let covered: boolean | null = null;

  const mouse = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  const turned = { x: 0, y: 0, speed: 0 };
  let drag: { id: number; x: number; y: number } | null = null;

  const hold = (seconds: number) => (leaveAt = Math.max(leaveAt, clock + seconds));
  const along = () => {
    const head = gentle(auto) * HEADLINE;
    return head + scrolled * (1 - head); // no stretch of scrolling is ever without effect
  };

  function wake() {
    idle = 0;
    // Past it, reading the rest of the page: nothing to draw.
    if (frame || (scrolled === 1 && scrollY >= room.run)) return;
    last = 0;
    frame = requestAnimationFrame(paint);
  }

  function paint(now: number) {
    const passed = last ? (now - last) / 1000 : 0.016;
    last = now;
    // The page is still starting up: a held-up frame slows the scene, never skips it.
    const step = Math.min(passed, 0.05);
    clock += step;
    shown += step;
    idle += step;
    // A graphics card that cannot keep up gets a slightly softer picture instead of a jerky one.
    if (shown > 0.5 && passed > 0.03 && passed < 0.4 && ++slow > 12 && detail > 0.75) {
      detail = Math.max(0.75, detail * 0.75);
      slow = 0;
    }

    const follow = 1 - Math.exp(-step * 5);
    eased.x += (mouse.x - eased.x) * follow;
    eased.y += (mouse.y - eased.y) * follow;
    if (!drag) {
      turned.y += turned.speed * step;
      turned.speed *= Math.exp(-step * 2.4);
      turned.x *= Math.exp(-step * 1.2);
    }
    sway += ((idle < REST_AFTER ? 1 : 0) - sway) * (1 - Math.exp(-step * 1.4));

    const target = clamp(scrollY / room.run);
    scrolled = Math.abs(target - scrolled) < 0.0006 ? target : scrolled + (target - scrolled) * (1 - Math.exp(-step * 9));
    if (auto < 1 && !drag && clock > leaveAt && along() < HEADLINE) auto = Math.min(1, auto + step / GLIDE);

    show();

    // Nothing left to move: stop drawing until something happens.
    const there = scrolled === target;
    const still = idle > REST_AFTER && sway < 0.01 && !drag && Math.abs(turned.speed) < 0.01 && along() >= HEADLINE;
    frame = there && (scrolled === 1 || still) ? 0 : requestAnimationFrame(paint);
  }

  function show() {
    const now = along();
    const aside = soft(part(now, ASIDE));
    const through = part(now, THROUGH);
    const { wide, high, side } = room;
    const [mx, my] = [eased.x, eased.y];

    // The tooth: at the centre, then beside the headline, then away into the smile.
    const size = Math.round(side * detail);
    if (size && canvas.width !== size) canvas.width = canvas.height = size;
    const seenTooth = part(shown, [0, 0.45]) * (1 - part(through, [0.3, 0.72])); // out of the dark, not as a silhouette
    canvas.style.opacity = String(seenTooth);
    canvas.style.visibility = seenTooth ? "visible" : "hidden";
    if (seenTooth) {
      const near = settle(part(clock, [0, 1.6]));
      const smile = through ? smileInPhoto() : null;
      const go = soft(part(through, [0, 0.8]));
      const x = mix(mix(0, room.beside.x - wide / 2, aside), smile ? smile.x - wide / 2 : wide * 0.2, go);
      // On its way to the smile it rises over the headline, so the words stay readable.
      const y = mix(aside * high * -0.03, smile ? smile.y - high * MIDDLE : 0, go) - Math.sin(Math.PI * go ** 0.7) * high * 0.13;
      canvas.style.transform = `translate3d(${x + mx * 12}px, ${y + my * 7 + Math.sin(clock * 1.3) * 5 * sway}px, 0) scale(${(0.84 + 0.16 * near) * mix(mix(1, room.beside.size, aside), 0.16, settle(go))})`;
      draw({
        x: REST.x * near + turned.x,
        y: REST.y - Math.PI * 2 * (1 - gentle(part(clock, SPIN))) + turned.y + mx * 0.5 + aside * 1.05 + go * 1.3,
        z: REST.z + Math.sin(clock * 0.9) * 0.012 * sway - aside * 0.1,
        light: settle(part(clock, LIT)),
        sweep: aside > 0 ? aside : part(clock, SHINE),
        yaw: mx * -0.14,
        pitch: my * 0.2 - aside * 0.06,
        distance: 6.2 - aside * 0.35,
      });
    }

    // The studio, in depth: the wall with the giant logo, dust in the air, blurred specks up close.
    const clear = 1 - soft(part(through, [0.05, 0.9]));
    studio.style.opacity = bokeh.style.opacity = String(clear);
    pool.style.transform = `translate3d(${(room.beside.x - wide / 2) * aside * 0.8}px, 0, 0)`;
    mark.style.transform = `translate3d(${mx * -22}px, ${my * -12 - aside * high * 0.03}px, 0) scale(${1 + aside * 0.03 + through * 0.4})`;
    mark.style.opacity = String(mix(1, 0.6, aside));
    dust.style.transform = `translate3d(${mx * 9}px, ${my * 6 - aside * high * 0.06 - through * high * 0.12}px, 0)`;
    bokeh.style.transform = `translate3d(${mx * 38 + aside * wide * 0.05}px, ${my * 24 - aside * high * 0.2 - through * high * 0.4}px, 0) scale(${1 + aside * 0.12 + through * 0.4})`;
    cover.style.visibility = through < 1 ? "visible" : "hidden";

    // The logo is uncovered from left to right as the light passes, then glides to the menu.
    const uncovered = seen ? 1 : part(clock, LOGO);
    const glide = gentle(part(now, [0.03, HEADLINE * 0.72]));
    const home = glide === 1;
    logo.style.opacity = uncovered && !home ? "1" : "0";
    logo.style.transform = `translate3d(${(room.menu.x - room.logo.x) * glide}px, ${(room.menu.y - room.logo.y) * glide}px, 0) scale(${mix(1, room.menu.w / room.logo.w, glide)})`;
    const edge = -20 + gentle(uncovered) * 140;
    logo.style.maskImage = uncovered < 1 ? `linear-gradient(100deg, #000 ${edge - 20}%, transparent ${edge}%)` : "";
    menuLogo.style.visibility = home ? "visible" : "hidden";

    // The headline and the buttons come in from the left, one after the other, once the tooth has passed.
    words.forEach((el, i) => {
      const come = settle(part(now, [HEADLINE * (0.52 + i * 0.1), HEADLINE * (0.9 + i * 0.1)]));
      el.style.opacity = String(come);
      el.style.transform = come < 1 ? `translate3d(${(come - 1) * 56}px, 0, 0)` : "none";
    });
    hero.toggleAttribute("data-readable", now > HEADLINE * 0.7);
    const skipping = 1 - part(now, [0.05, 0.25]);
    skip.style.opacity = String(skipping);
    skip.style.visibility = skipping ? "visible" : "hidden";

    // The photo comes to meet the visitor as the studio clears.
    photos.style.transform = through && through < 1 ? `scale(${1 + 0.07 * (1 - soft(through))})` : "";
    const covering = through < 0.9;
    if (covering !== covered) covers((covered = covering));
  }

  /** Where the smile is in the hero: the photo is cropped to fit, so work it out from the crop. */
  function smileInPhoto() {
    const photo = hero.querySelector<HTMLImageElement>("[data-hero-slide='0'][data-state='active'] img");
    if (!photo?.naturalWidth) return null;
    const [boxW, boxH] = [photo.offsetWidth, photo.offsetHeight];
    const [w, h] = [2400, 1497];
    const zoom = Math.max(boxW / w, boxH / h);
    const [px, py] = getComputedStyle(photo).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    return { x: (room.wide - boxW) / 2 + (boxW - w * zoom) * px + 0.53 * w * zoom, y: (room.high - boxH) / 2 + (boxH - h * zoom) * py + 0.46 * h * zoom };
  }

  // ---- The visitor: the mouse turns the tooth and moves the camera, dragging spins the tooth.
  on("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    wake();
    if (!drag || drag.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    drag = { ...drag, x: e.clientX, y: e.clientY };
    turned.y += dx * 0.011;
    turned.x = clamp(turned.x + dy * 0.006, -0.9, 0.9);
    turned.speed = dx * 0.011 * 60;
  });
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      canvas.dataset.held = "";
      wake();
    },
    { signal },
  );
  const letGo = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    delete canvas.dataset.held;
    hold(LINGER.drag);
  };
  on("pointerup", letGo);
  on("pointercancel", letGo);

  // ---- Scrolling is the page's own; the scene only follows it.
  on("scroll", () => {
    hold(LINGER.scroll);
    wake();
  });
  skip.addEventListener("click", () => scrollTo({ top: room.run, behavior: "instant" }), { signal });
  // With the keyboard: whatever is reached is shown.
  hero.addEventListener(
    "focusin",
    (e) => {
      if (words.some((w) => w.contains(e.target as Node))) leaveAt = 0;
      wake();
    },
    { signal },
  );

  const again = () => {
    measure();
    wake();
  };
  on("resize", () => (matchMedia(ROOM).matches ? again() : over()));
  canvas.addEventListener("webglcontextlost", over, { signal });
  if (document.readyState !== "complete") on("load", again);
  document.fonts.ready.then(() => signal.aborted || again());

  function end() {
    cancelAnimationFrame(frame);
    listening.abort();
    stop();
    for (const el of [cover, studio, pool, mark, dust, bokeh, canvas, logo, skip, menuLogo, photos, ...words])
      for (const name of ["opacity", "transform", "visibility", "mask-image"]) el.style.removeProperty(name);
    hero.removeAttribute("data-readable");
  }

  measure();
  scrolled = clamp(scrollY / room.run);
  show(); // everything in place before the first frame
  wake();
  return end;
}
