'use client';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Link from 'next/link';
import { formatCompact, formatCurrency } from '@/lib/financial-engine';
import { useCurrency } from '@/components/providers/currency-provider';
export type CashMonth = { month: string; Income: number; Expenses: number };
export function CashFlowChart({ months }: { months: CashMonth[] }) {
  const { currency } = useCurrency();
  const [period, setPeriod] = useState(6);
  const data = months.slice(-period);
  return (
    <section className="glass-card min-w-0 rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <h2 className="font-semibold">Cash flow</h2>
        <div className="flex bg-muted rounded-lg p-1">
          {[3, 6, 12].map((n) => (
            <button
              key={n}
              className="text-xs px-2 py-1.5 rounded-md aria-pressed:bg-card aria-pressed:shadow-sm cursor-pointer"
              aria-pressed={n === period}
              onClick={() => setPeriod(n)}
            >
              {n}M
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Recorded transactions ·{' '}
        <Link className="text-primary underline" href="/dashboard/transactions">
          View activity
        </Link>
      </p>
      <div className="flex gap-4 my-5 text-xs">
        <span>
          <i className="inline-block size-2 rounded-full bg-chart-1 mr-1" /> Income
        </span>
        <span>
          <i className="inline-block size-2 rounded-full bg-chart-2 mr-1" /> Expenses
        </span>
      </div>
      {data.some((d) => d.Income || d.Expenses) ? (
        <>
          <ResponsiveContainer width="100%" height={242} minWidth={0}>
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} minTickGap={5} />
              <YAxis
                width={60}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCompact(v, currency)}
                fontSize={11}
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)' }}
                contentStyle={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                }}
                formatter={(value) => formatCurrency(Number(value), currency)}
              />
              <Bar
                dataKey="Income"
                fill="var(--chart-1)"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
                isAnimationActive={false}
              />
              <Bar
                dataKey="Expenses"
                fill="var(--chart-2)"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
          <table className="sr-only">
            <caption>Monthly transactions</caption>
            <tbody>
              {data.map((d) => (
                <tr key={d.month}>
                  <th>{d.month}</th>
                  <td>Income {formatCurrency(d.Income, currency)}</td>
                  <td>Expenses {formatCurrency(d.Expenses, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <div className="h-52 grid place-content-center text-center text-muted-foreground text-sm">
          No transactions recorded in this period.
        </div>
      )}
    </section>
  );
}
