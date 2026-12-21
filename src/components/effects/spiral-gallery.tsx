'use client';
import { useRef } from 'react';
import { stories } from './config';
import { StoryImage } from './story-image';
import { useScene, useSimplified } from './use-scene';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function arrange(el: HTMLDivElement, rotation: number) {
  el.querySelectorAll('a').forEach((card, i) => {
    const angle = ((i + rotation) * Math.PI) / 3;
    const z = Math.cos(angle);
    card.style.transform =
      'translate(-50%,-50%) translate3d(' +
      Math.sin(angle) * 136 +
      '%,' +
      (i - 2.5) * 21 +
      '%,' +
      z * 125 +
      'px) rotateY(' +
      -Math.sin(angle) * 32 +
      'deg)';
    card.style.zIndex = String(Math.round(z * 100 + 110));
    card.style.opacity = String(0.66 + 0.34 * z);
  });
}
export function SpiralGallery() {
  const offset = useRef(0);
  const scroll = useRef(0);
  const drag = useRef<number | null>(null);
  const moved = useRef(false);
  const simple = useSimplified();
  const ref = useScene<HTMLDivElement>((el, p) => {
    scroll.current = p * 4;
    arrange(el, scroll.current + offset.current);
  });
  function rotate(n: number) {
    offset.current += n;
    if (ref.current) arrange(ref.current, scroll.current + offset.current);
  }
  return (
    <>
      <div
        className={'spiral' + (simple ? ' simple' : '')}
        ref={ref}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (!simple) {
            drag.current = e.clientX;
            moved.current = false;
          }
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const delta = e.clientX - drag.current;
          if (Math.abs(delta) < 4) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = true;
          rotate(delta / 140);
          drag.current = e.clientX;
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {stories.map(({ title, href }, i) => (
          <Link
            draggable={false}
            key={title}
            href={href}
            onClick={(e) => {
              if (e.detail && moved.current) e.preventDefault();
            }}
            onFocus={(e) => {
              if (!simple && e.currentTarget.matches(':focus-visible'))
                rotate(-i - offset.current - scroll.current);
            }}
          >
            <StoryImage index={i} />
            <span>{title} ↗</span>
          </Link>
        ))}
      </div>
      {!simple && (
        <div className="gallery-controls">
          <button aria-label="Previous image" onClick={() => rotate(1)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next image" onClick={() => rotate(-1)}>
            <ArrowRight />
          </button>
        </div>
      )}
    </>
  );
}
