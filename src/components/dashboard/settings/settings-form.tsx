'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { displayAmount, INR_PER_USD } from '@/lib/financial-engine/personal-finance';
import { EXPENSE_CATEGORIES } from '@/lib/transaction-categories';
import { updateSettings } from '@/actions/settings';

export interface SettingsValues {
  balances: { id: string; name: string; kind: 'bank' | 'debt'; amount: number }[];
  budgets: Record<string, number>;
  name: string;
  email: string;
  occupation: string;
  age: number | null;
  monthlyIncome: number;
  additionalIncome: number;
  incomeType: 'SALARY' | 'STIPEND' | 'ALLOWANCE' | 'FREELANCE' | 'PART_TIME' | 'OTHER';
  currency: 'INR' | 'USD';
  studentMode: boolean;
}

const INCOME_TYPES = {
  SALARY: 'Salary',
  FREELANCE: 'Freelance / Contract',
  STIPEND: 'Stipend',
  ALLOWANCE: 'Allowance',
  PART_TIME: 'Part-Time',
  OTHER: 'Other',
} as const;

const CURRENCIES = { INR: '₹ Indian Rupee (INR)', USD: '$ US Dollar (USD)' } as const;

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const router = useRouter();
  const symbol = initial.currency === 'USD' ? '$' : '₹';
  const displayIncome = (value: number) => displayAmount(value, initial.currency);
  const [studentMode, setStudentMode] = useState(initial.studentMode);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('incomeCurrency', initial.currency);
    if (studentMode) formData.set('studentMode', 'on');
    else formData.delete('studentMode');
    setError('');

    startTransition(async () => {
      const result = await updateSettings(formData);
      if ('error' in result) {
        setError(result.error);
        return;
      }
      toast.success('Settings saved');
      router.refresh();
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      {error && <div role="alert" className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear in MoneyMatrix.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={initial.name} maxLength={60} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={initial.email} disabled readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="occupation">Occupation</Label>
            <Input id="occupation" name="occupation" defaultValue={initial.occupation} maxLength={60} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input id="age" name="age" type="number" min={18} max={100} defaultValue={initial.age ?? ''} />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle>Income</CardTitle>
          <CardDescription>Used for your savings rate, budget and cash flow comparisons.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="monthlyIncome">Monthly income ({symbol})</Label>
            <Input id="monthlyIncome" name="monthlyIncome" type="number" min={0} step="0.01" defaultValue={displayIncome(initial.monthlyIncome)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="additionalIncome">Additional monthly income ({symbol})</Label>
            <Input id="additionalIncome" name="additionalIncome" type="number" min={0} step="0.01" defaultValue={displayIncome(initial.additionalIncome)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="incomeType">Main income source</Label>
            <Select name="incomeType" defaultValue={initial.incomeType} items={INCOME_TYPES}>
              <SelectTrigger id="incomeType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(INCOME_TYPES).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle>Balances and debt ({symbol})</CardTitle>
          <CardDescription>Update these amounts when your balances change. Logging transactions tracks cash flow separately. Manage savings and other assets in Investments.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {initial.balances.map(row => {
            const key = row.kind + '.' + row.id;
            return (
              <div key={key} className="space-y-2">
                <Label htmlFor={key}>{row.kind === 'bank' ? 'Bank balance' : 'Outstanding debt'} · {row.name}</Label>
                <input type="hidden" name={key + '.original'} value={row.amount} />
                <Input id={key} name={key} type="number" min={0} step="0.01" required defaultValue={displayIncome(row.amount)} />
              </div>
            );
          })}
        </CardContent>
      </Card>
      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle>Monthly budget ({symbol})</CardTitle>
          <CardDescription>Enter a monthly limit for each category. Use zero to remove a limit. Recorded expenses stay unchanged.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {EXPENSE_CATEGORIES.map((category, index) => (
            <div className="space-y-2" key={category}>
              <Label htmlFor={'budget-' + index}>{category}</Label>
              <Input id={'budget-' + index} name={'budget.' + category} type="number" min={0} step="0.01"
                required defaultValue={displayIncome(initial.budgets[category] ?? 0)} />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="glass-card bg-card/70 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="currency">Display currency</Label><p className="text-xs text-muted-foreground">Changes apply after saving. USD uses a fixed <a className="underline" href="https://fred.stlouisfed.org/series/DEXINUS">Federal Reserve rate</a> of ₹{INR_PER_USD} on 24 Dec 2026. Actual conversion rates may differ.</p>
            <Select name="currency" defaultValue={initial.currency} items={CURRENCIES}>
              <SelectTrigger id="currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CURRENCIES).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
            <div>
              <Label htmlFor="studentMode" className="cursor-pointer">Student Mode</Label>
              <p className="text-xs text-muted-foreground mt-0.5">A simpler dashboard built around allowances, stipends and saving.</p>
            </div>
            <Switch id="studentMode" checked={studentMode} onCheckedChange={setStudentMode} />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-end items-center gap-3">
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save changes
        </Button>
      </div>
    </form>
  );
}
