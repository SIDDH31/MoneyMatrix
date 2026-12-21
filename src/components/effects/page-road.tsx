'use client';
import { ScrollFrame } from './scroll-frame';
import { clamp } from './use-scene';
const milestones = ['Track spending', 'Set a budget', 'Build a reserve', 'Plan investments'];
export function PageRoad() {
  return (
    <ScrollFrame
      name="page-road"
      paint={(el, p) => {
        el.style.setProperty('--dash', p * 360 + 'px');
        el.querySelectorAll('li').forEach((item, i) => {
          const distance = clamp(0.6 + p * 1.36 - i * 0.39);
          item.style.setProperty('--y', 16 + distance ** 2 * 76 + '%');
          item.style.setProperty('--scale', String(0.52 + 0.58 * distance));
          item.style.setProperty('--alpha', String(Math.min(1, distance * 6, (1 - distance) * 10)));
        });
      }}
    >
      <div className="asphalt" />
      <ol>
        {milestones.map((label, i) => (
          <li key={label}>
            <small>0{i + 1}</small>
            {label}
          </li>
        ))}
      </ol>
    </ScrollFrame>
  );
}
