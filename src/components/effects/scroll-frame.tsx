'use client';
import { type ReactNode } from 'react';
import { useScene, useSimplified } from './use-scene';

export function ScrollFrame({
  name,
  children,
  paint,
}: {
  name: string;
  children: ReactNode;
  paint: (el: HTMLDivElement, progress: number) => void;
}) {
  const simple = useSimplified();
  const ref = useScene<HTMLDivElement>(paint, true, true);
  return (
    <div key={String(simple)} ref={ref} className={'scroll-frame ' + name + (simple ? ' simple' : '')}>
      <div className="scene-window">{children}</div>
    </div>
  );
}
