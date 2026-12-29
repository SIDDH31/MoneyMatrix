'use client';

import Link from 'next/link';
import { useCurrency } from '@/components/providers/currency-provider';
import { formatCurrency } from '@/lib/financial-engine';

export function PlanFigures({ liquid, coverage, income, budget }: {
  liquid: number; coverage: number | null; income: number; budget: number;
}) {
  const { currency } = useCurrency();
  const money = (amount: number) => formatCurrency(amount, currency);
  const gap = income - budget;
  const rows = [
    ['Bank balances and cash', money(liquid)],
    ['Planned monthly spending', budget ? money(budget) : 'No budget set'],
    ['Cash coverage', coverage === null ? 'Set a budget' : coverage + (coverage === 1 ? ' month' : ' months')],
    [gap < 0 ? 'Planned monthly shortfall' : 'Planned monthly surplus', budget ? money(Math.abs(gap)) : '—'],
  ];
  return (
    <section className="rounded-xl border bg-card p-6">
      <h2 className="font-semibold">How far your cash goes</h2>
      <p className="mt-1 text-sm text-muted-foreground">Based on your current plan and manually entered balances.</p>
      <dl className="my-4 divide-y">
        {rows.map(([label, value]) => (
          <div className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={label}>
            <dt>{label}</dt><dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Link className="text-sm font-medium underline underline-offset-4" href="/about#calculations">How we calculate these figures</Link>
    </section>
  );
}
