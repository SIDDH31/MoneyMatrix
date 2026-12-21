'use client';
import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react';

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribe(update: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}
const serverSnapshot = () => false;
const shouldSimplify = () =>
  matchMedia(motionQuery).matches ||
  (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2) ||
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

export function useSimplified() {
  return useSyncExternalStore(subscribe, shouldSimplify, serverSnapshot);
}

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

// Only the visible scene subscribes to scroll. DOM updates avoid a React render per frame.
export function useScene<T extends HTMLElement>(
  draw: (el: T, progress: number) => void,
  enabled = true,
  pinned = false,
) {
  const ref = useRef<T>(null);
  const simple = useSimplified();
  const paint = useEffectEvent(draw);
  useEffect(() => {
    const el = ref.current;
    if (!el || simple || !enabled || shouldSimplify()) return;
    let frame = 0;
    function update() {
      frame = 0;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const p = pinned
        ? -top / Math.max(1, height - innerHeight)
        : (innerHeight - top) / (height + innerHeight);
      paint(el, clamp(p));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function stop() {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        stop();
        return;
      }
      schedule();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [enabled, simple, pinned]);
  return ref;
}
