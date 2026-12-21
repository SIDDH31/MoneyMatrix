'use client';
import { ArrowDownLeft, ArrowUpRight, Wallet, PiggyBank } from 'lucide-react';
import { recordedSavingsRate } from '@/lib/financial-engine/summary';
import { formatCurrency } from '@/lib/financial-engine';
import { useCurrency } from '@/components/providers/currency-provider';
interface Props {
  totalAssets: number;
  totalLiabilities: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  actual: { Income: number; Expenses: number };
}
export function OverviewCards({
  totalAssets,
  totalLiabilities,
  monthlyIncome,
  monthlyExpenses,
  actual,
}: Props) {
  const { currency } = useCurrency();
  const money = (n: number) => formatCurrency(n, currency);
  const rate = recordedSavingsRate(actual.Income, actual.Expenses) ?? '—';
  const cards = [
    [
      'Net worth',
      money(totalAssets - totalLiabilities),
      'Assets ' + money(totalAssets) + ' · Debt ' + money(totalLiabilities),
      Wallet,
    ],
    ['Income', money(actual.Income), 'Planned ' + money(monthlyIncome), ArrowDownLeft],
    ['Expenses', money(actual.Expenses), 'Budget ' + money(monthlyExpenses), ArrowUpRight],
    ['Savings rate', rate, 'Net ' + money(actual.Income - actual.Expenses), PiggyBank],
  ] as const;
  return (
    <div className="metric-grid">
      {cards.map(([label, value, sub, Icon]) => (
        <section key={label}>
          <h2>
            <Icon size={18} />
            {label}
          </h2>
          <strong>{value}</strong>
          <p>{sub}</p>
        </section>
      ))}
    </div>
  );
}
