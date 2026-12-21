'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { effects } from './config';
import { clamp, useSimplified } from './use-scene';

export function JellyScroll({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const simple = useSimplified();
  useEffect(() => {
    const el = ref.current;
    if (!el || simple || !effects.jelly) return;
    let frame = 0,
      prev = 0,
      velocity = 0,
      displacement = 0;
    const tick = () => {
      velocity = (velocity - displacement * 0.14) * 0.75;
      displacement += velocity;
      el.style.transform =
        'skewY(' + displacement + 'deg) scaleY(' + (1 + Math.abs(displacement) * 0.012) + ')';
      if (Math.abs(velocity) + Math.abs(displacement) > 0.02) frame = requestAnimationFrame(tick);
      else {
        el.style.transform = '';
        frame = 0;
      }
    };
    function move() {
      velocity = clamp(velocity + (scrollY - prev) * 0.012, -0.85, 0.85);
      prev = scrollY;
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function stop() {
      window.removeEventListener('scroll', move);
      cancelAnimationFrame(frame);
      frame = velocity = displacement = 0;
      if (el) el.style.transform = '';
    }
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return stop();
      prev = scrollY;
      window.addEventListener('scroll', move, { passive: true });
    });
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [simple]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
