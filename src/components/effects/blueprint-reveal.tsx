'use client';
import { useRef, useId } from 'react';
import { RotateCcw } from 'lucide-react';
import { effects } from './config';
import { clamp, useSimplified } from './use-scene';

function Preview({ plan = false }: { plan?: boolean }) {
  const id = useId();
  return (
    <div className={'preview-art ' + (plan ? 'draft' : '')} aria-hidden={plan}>
      <div className="preview-top">
        <b>MoneyMatrix</b>
        <span>Overview &nbsp; / &nbsp; Demo</span>
      </div>
      <div className="preview-graph">
        <small>Net worth</small>
        <strong>₹12,45,000</strong>
        <em>↗ 4.2% this month</em>
        <svg
          viewBox="0 0 500 128"
          preserveAspectRatio="none"
          aria-label="Illustrative net worth trend"
          role="img"
        >
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".4" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 20H500M0 60H500M0 100H500"
            stroke="currentColor"
            opacity=".22"
            strokeDasharray="4 6"
          />
          <path
            d="M0 108L29 81 48 92 78 82 103 90 132 54 177 67 192 55 212 72 233 59 255 68 303 25 338 42 368 28 389 43 428 16 462 26 500 5V128H0Z"
            fill={plan ? 'none' : 'url(#' + id + ')'}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="preview-goals">
        <b>Goals</b>
        <p>
          Emergency fund <span>80%</span>
        </p>
        <i />
        <p>
          New laptop <span>45%</span>
        </p>
        <i />
      </div>
    </div>
  );
}
export function BlueprintReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const simple = useSimplified();

  const change = (value: number) => {
    ref.current?.style.setProperty('--wipe', value + '%');
    if (input.current) input.current.value = String(Math.round(value));
  };
  return (
    <div className="reveal-wrap">
      <div
        className="reveal"
        style={!effects.blueprint ? { cursor: 'default' } : undefined}
        ref={ref}
        onPointerMove={(e) => {
          if (!effects.blueprint || simple) return;
          const r = e.currentTarget.getBoundingClientRect();
          change(clamp((e.clientX - r.left) / r.width) * 100);
        }}
      >
        <Preview />
        {effects.blueprint && (
          <>
            <Preview plan />
            <span className="reveal-line" aria-hidden="true" />
          </>
        )}
      </div>
      {effects.blueprint && (
        <div className="wipe-control">
          <span>Blueprint</span>
          <input
            ref={input}
            aria-label="Reveal finished dashboard"
            type="range"
            defaultValue={72}
            min="0"
            max="100"
            onChange={(e) => change(+e.target.value)}
          />
          <button type="button" onClick={() => change(0)}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      )}
    </div>
  );
}
