"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registrado = false;

/** Registra plugins uma única vez (seguro no SSR). */
export function iniciarGsap() {
  if (typeof window === "undefined" || registrado) return gsap;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.inOut" });
  registrado = true;
  return gsap;
}

export { gsap, ScrollTrigger };
