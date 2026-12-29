import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion.js';

gsap.registerPlugin(ScrollTrigger);

// V2.3: one Lenis instance for the shell; each route owns its own ScrollTriggers.
export function createScroll() {
  const reduced = prefersReducedMotion();
  let lenis = null;
  let rafId = null;

  if (!reduced) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    rafId = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(rafId);
    gsap.ticker.lagSmoothing(0);
  }

  return {
    reduced,
    lenis,
    ScrollTrigger,
    scrollTo(top, opts = {}) {
      if (lenis) lenis.scrollTo(top, opts);
      else window.scrollTo(0, top);
    },
    resize() { lenis?.resize(); },
    stop() { if (lenis) lenis.stop(); },
    start() { if (lenis) lenis.start(); },
    destroy() {
      if (rafId) gsap.ticker.remove(rafId);
      if (lenis) lenis.destroy();
    },
  };
}
