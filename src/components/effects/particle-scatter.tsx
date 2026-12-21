'use client';
import { useEffect, useId, useRef } from 'react';
import { effects } from './config';
import { useSimplified } from './use-scene';

// The same silhouette drives the static vector, glass layers and particle mask.
export const mark =
  'M124 365V114L196 98L288 223L381 57L453 41V292L384 308V174L309 308L266 318L193 218V350Z';
export function ParticleScatter({ className = '' }: { className?: string }) {
  const id = useId().replaceAll(':', '');
  const ref = useRef<HTMLCanvasElement>(null);
  const simple = useSimplified();
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || simple || !effects.particles || typeof Path2D === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = 600 * scale;
    canvas.height = 450 * scale;
    ctx.scale(scale, scale);
    const mask = new Path2D(mark);
    const dots = [];
    const test = document.createElement('canvas').getContext('2d');
    if (!test) return;
    const step = canvas.clientWidth < 460 ? 4.25 : 2.9;
    for (let x = 123; x < 456; x += step) {
      for (let y = 40 - ((x * 0.22) % step); y < 368; y += step) {
        if (test.isPointInPath(mask, x, y))
          dots.push({ x, y, dx: 0, dy: 0, size: 0.65 + Math.random() * 0.95 });
      }
    }
    const points = dots.slice(0, 6500);
    let frame = 0,
      mx = -500,
      my = -500,
      visible = false;
    const gradient = ctx.createLinearGradient(130, 320, 395, 62);
    gradient.addColorStop(0, '#6effbd');
    gradient.addColorStop(0.28, '#e2ffed');
    gradient.addColorStop(0.55, '#2bd69c');
    gradient.addColorStop(1, '#d6ffe6');
    function paint() {
      if (!ctx) return;
      frame = 0;
      ctx.clearRect(0, 0, 600, 450);
      ctx.fillStyle = gradient;
      let moving = false;
      for (const p of points) {
        const a = p.x - mx,
          b = p.y - my,
          d = Math.sqrt(a * a + b * b);
        const force = Math.max(0, 86 - d) ** 2 / 88 / Math.max(1, d);
        const vx = (a * force - p.dx) * 0.17,
          vy = (b * force - p.dy) * 0.17;
        p.dx += vx;
        p.dy += vy;
        if (Math.abs(vx) + Math.abs(vy) > 0.045) moving = true;
        ctx.fillRect(p.x + p.dx, p.y + p.dy, p.size, p.size);
      }
      if (moving && visible) frame = requestAnimationFrame(paint);
    }
    function aim(x = -500, y = -500) {
      mx = x;
      my = y;
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }
    function move(e: PointerEvent) {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      aim(((e.clientX - r.left) * 600) / r.width, ((e.clientY - r.top) * 450) / r.height);
    }
    function reset() {
      aim();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) aim();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(canvas);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointerleave', reset);
    canvas.addEventListener('pointerup', reset);
    canvas.addEventListener('pointercancel', reset);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, 600, 450);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerdown', move);
      canvas.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('pointerup', reset);
      canvas.removeEventListener('pointercancel', reset);
    };
  }, [simple]);
  const fill = (name: string) => 'url(#' + id + name + ')';
  return (
    <div className={'matrix-mark ' + className} aria-hidden="true">
      <svg viewBox="0 0 600 450" fill="none">
        <defs>
          <linearGradient id={id + 'edge'} x1="0" y1="0" x2=".95" y2=".6">
            {[
              '#1b956b',
              '#5affb1',
              '#003427',
              '#1bc483',
              '#052620',
              '#064538',
              '#36d995',
              '#004533',
              '#66ffbd',
            ].map((color, i) => (
              <stop key={color} offset={i / 8} stopColor={color} />
            ))}
          </linearGradient>
          <linearGradient id={id + 'face'} x2=".33" y2="1">
            <stop stopColor="#a8ffd3" />
            <stop offset=".25" stopColor="#42dc9e" />
            <stop offset=".52" stopColor="#008d69" />
            <stop offset=".8" stopColor="#005340" />
            <stop offset="1" stopColor="#082720" />
          </linearGradient>
          <linearGradient id={id + 'rim'} x2=".6" y2="1">
            <stop stopColor="white" />
            <stop offset=".45" stopColor="#aaffcf" />
            <stop offset=".85" stopColor="#008057" />
            <stop offset="1" stopColor="#8affc9" />
          </linearGradient>
          <path d={mark} id={id + 'mark'} />
        </defs>
        {Array.from({ length: 36 }, (_, j) => {
          const i = 36 - j;
          return (
            <use
              key={j}
              href={'#' + id + 'mark'}
              transform={'translate(' + i * 1.16 + ' ' + i * 0.86 + ')'}
              fill={fill('edge')}
              stroke={i % 6 === 0 ? '#7fffc1' : '#021e15'}
              strokeOpacity={i % 6 === 0 ? 0.64 : 0.35}
              strokeWidth="1.1"
            />
          );
        })}
        <use
          href={'#' + id + 'mark'}
          fill={fill('face')}
          stroke={fill('rim')}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M124 115L196 99L288 224L381 58L453 42" stroke="#e0ffef" strokeWidth="1.8" />
      </svg>
      <canvas ref={ref} />
    </div>
  );
}
