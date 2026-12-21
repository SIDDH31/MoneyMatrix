'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PiggyBank, ReceiptText, ArrowUpCircle, Percent } from 'lucide-react';
import { recordedSavingsRate } from '@/lib/financial-engine/summary';
import { useCurrency } from '@/components/providers/currency-provider';
import { formatCurrency } from '@/lib/financial-engine';
import { motion } from 'motion/react';

interface StudentOverviewProps {
  monthlyIncome: number;
  monthlyExpenses: number;
  totalSavings: number;
  actual: { Income: number; Expenses: number };
}

export function StudentOverview({ monthlyIncome, monthlyExpenses, totalSavings, actual }: StudentOverviewProps) {
  const { currency } = useCurrency();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Income this month</CardTitle>
          <ArrowUpCircle className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(actual.Income, currency)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Planned {formatCurrency(monthlyIncome, currency)}</p>
        </CardContent>
      </Card>

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Spent this month</CardTitle>
          <ReceiptText className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(actual.Expenses, currency)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Budget {formatCurrency(monthlyExpenses, currency)}</p>
        </CardContent>
      </Card>

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
          <PiggyBank className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">
            {formatCurrency(totalSavings, currency)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Bank balances + cash</p>
        </CardContent>
      </Card>

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Savings rate this month</CardTitle>
          <Percent className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {recordedSavingsRate(actual.Income, actual.Expenses) ?? '—'}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Net {formatCurrency(actual.Income - actual.Expenses, currency)}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
