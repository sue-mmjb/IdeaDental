"use client";

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { bezier, duration, ease } from "./motion-tokens";

// Register once, client-side only. Used for the menu, the accordions and the review swap.
// Scrolling is native, and everything tied to it is plain CSS (globals.css, hero.module.css).
if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase, useGSAP);
  for (const [name, points] of Object.entries(bezier)) CustomEase.create(name, points);
  gsap.defaults({ ease: ease.out, duration: duration.enter });
}

export { gsap, useGSAP };
