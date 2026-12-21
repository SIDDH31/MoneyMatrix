'use client';
import { ScrollFrame } from './scroll-frame';
import { StoryImage } from './story-image';
import { stories } from './config';
import { clamp } from './use-scene';
import Link from 'next/link';

export function PhotoTunnel() {
  return (
    <ScrollFrame
      name="tunnel"
      paint={(el, p) => {
        el.querySelectorAll<HTMLElement>('.tunnel-tile').forEach((item, i) => {
          const t = (p * 0.65 + p * p * 0.35) * 2.8 - i * 0.32 + 0.32;
          const size = 0.1 + Math.pow(clamp(t, 0, 1.35), 2) * 1.5;
          item.style.transform =
            'translate(-50%,-50%) translate(' +
            (i % 2 ? 1 : -1) * size * 106 +
            '%,' +
            ((i % 3) - 1) * size * 86 +
            '%) scale(' +
            size +
            ')';
          item.style.opacity = String(clamp(Math.min(t * 5, (1.35 - t) * 5)));
        });
        el.style.setProperty('--end', String(clamp((p - 0.75) * 5)));
        el.style.setProperty('--click', p > 0.75 ? 'auto' : 'none');
      }}
    >
      {stories.map(({ title }, i) => (
        <div className="tunnel-tile" key={title}>
          <StoryImage index={i} />
        </div>
      ))}
      <div className="tunnel-end">
        <h3>Start with one goal.</h3>
        <Link className="lab-action" href="/register">
          Start for free →
        </Link>
      </div>
    </ScrollFrame>
  );
}
