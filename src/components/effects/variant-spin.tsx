'use client';
import { useState, useRef } from 'react';
import { Activity } from 'lucide-react';
import { effects } from './config';
import { useSimplified } from './use-scene';

const variants = [
  [
    'Everyday',
    'Monthly cash flow',
    'Track income and spending together to see how much you have left.',
    '#6eecb6',
    '₹22,800',
  ],
  [
    'Investing',
    'Investments',
    'Compare the amount you invested with the current value of your assets.',
    '#a3c7ff',
    '₹8,30,000',
  ],
  [
    'Student',
    'Monthly allowance',
    'Plan for books, rent and a little extra between stipends.',
    '#f4cc80',
    '₹12,000',
  ],
];
export function VariantSpin() {
  const [turn, setTurn] = useState(0);
  const start = useRef<number | null>(null);
  const simple = useSimplified();
  const index = ((turn % 3) + 3) % 3;
  const [name, title, description, tone, value] = variants[index];
  return (
    <div
      className="variant"
      style={{
        background: 'radial-gradient(ellipse at 50% 15%,' + tone + '36,transparent 72%),#0e1817',
      }}
    >
      <div
        className="variant-stage"
        onPointerDown={(e) => {
          if (effects.variants) {
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => (start.current = null)}
        onPointerUp={(e) => {
          if (start.current !== null && Math.abs(e.clientX - start.current) > 25)
            setTurn(turn + Math.sign(e.clientX - start.current));
          start.current = null;
        }}
      >
        <div
          className="variant-card"
          style={{
            backgroundColor: tone,
            transform:
              (!simple && effects.variants ? 'rotateY(' + turn * 360 + 'deg) ' : '') + 'rotate(-6deg)',
          }}
        >
          <div>
            <Activity /> MoneyMatrix <b>{name}</b>
          </div>
          <p>{title}</p>
          <strong>{value}</strong>
        </div>
      </div>
      <div className="variant-buttons">
        {variants.map(([label], i) => (
          <button key={label} aria-pressed={index === i} onClick={() => setTurn(turn + i - index)}>
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{description}</p>
    </div>
  );
}
