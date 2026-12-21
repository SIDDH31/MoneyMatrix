'use client';
import { ScrollFrame } from './scroll-frame';
import { ChartNoAxesCombined, Wallet, Target } from 'lucide-react';
const layers = [
  ['Investments', ChartNoAxesCombined],
  ['Savings goals', Target],
  ['Daily spending', Wallet],
] as const;
export function ExplodedView() {
  return (
    <ScrollFrame
      name="exploded"
      paint={(el, p) => el.style.setProperty('--open', String(Math.sin(p * Math.PI) ** 2))}
    >
      <div className="stack">
        {layers.map(([label, Icon], i) => (
          <div
            key={label}
            style={{
              top: 'calc(50% + ' + (i - 1) + ' * (24px + var(--open,0) * min(17svh,128px)))',
              zIndex: 3 - i,
            }}
          >
            <div>
              <Icon size={42} />
            </div>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </ScrollFrame>
  );
}
