import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Drives page scrolling with Lenis for an inertial, smoothed feel. Keeps
 * GSAP's ScrollTrigger and Framer Motion's whileInView/IntersectionObserver
 * (both of which just read scroll position) perfectly in sync.
 *
 * Returns a `scrollToEl` helper so JS-driven navigation (this app's nav
 * calls `scrollIntoView` directly rather than using `<a href="#...">`) can
 * route through Lenis instead of the browser's native smooth scroll.
 *
 * Respects prefers-reduced-motion by skipping the smoothing entirely.
 */
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenisRef.current = null;
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    };
  }, []);

  const scrollToEl = (target: HTMLElement | string, offset = -72) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 1.2 });
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return { scrollToEl };
}
