'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Loader2 } from 'lucide-react';
import { displayAmount, formatCurrency } from '@/lib/financial-engine';
import { saveAsset, removeAsset } from '@/actions/investments';
import { useCurrency } from '@/components/providers/currency-provider';

const ASSET_CATEGORIES = [
  'CASH_EQUIVALENT',
  'INVESTMENT',
  'PROPERTY',
  'VEHICLE',
  'ELECTRONICS',
  'JEWELRY',
  'OTHER',
] as const;

interface Holding {
  id: string;
  name: string;
  category: string;
  investedAmount: number;
  currentValue: number;
}

export function Holdings({ items }: { items: Holding[] }) {
  const { currency } = useCurrency();
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">Assets</h2>
      <p className="mb-3 text-sm text-muted-foreground">All recorded assets appear here. Portfolio returns above include only the Investment category.</p>
      {!items.length && <p className="text-sm">Add an asset to start tracking its value.</p>}
      {items.map(item => (
        <div key={item.id} className="flex flex-wrap items-center gap-3 border-t py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.name}</p>
            <p className="text-xs capitalize text-muted-foreground">{item.category.toLowerCase().replaceAll('_', ' ')}</p>
          </div>
          <span className="tabular-nums">{formatCurrency(item.currentValue, currency)}</span>
          <AddAssetModal asset={item} />
        </div>
      ))}
    </section>
  );
}

export function AddAssetModal({ asset }: { asset?: Holding }) {
  const { currency } = useCurrency();
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState('');

  const run = async (action: () => ReturnType<typeof saveAsset>) => {
    setIsPending(true);
    setError('');
    try {
      const result = await action();
      if (result.error) setError(result.error);
      else setOpen(false);
    } catch {
      setError('Could not reach the server. Please retry.');
    } finally {
      setIsPending(false);
    }
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('currency', currency);
    void run(() => saveAsset(formData, asset?.id));
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isPending) { setError(''); setOpen(next); } }}>
      <DialogTrigger render={<Button className="gap-2" variant={asset ? "outline" : "default"} />}>
        {asset ? 'Edit' : <><Plus className="h-4 w-4" />Add asset</>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{asset ? 'Edit asset' : 'Add asset'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}
          
          <div className="space-y-2">
            <Label htmlFor="category">Asset Category</Label>
            <Select name="category" required defaultValue={asset?.category ?? 'INVESTMENT'}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Select asset category" />
              </SelectTrigger>
              <SelectContent>
                {ASSET_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Asset Name or Ticker</Label>
            <Input id="name" name="name" defaultValue={asset?.name} maxLength={100} placeholder="e.g. AAPL, Vanguard S&P 500" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="investedAmount">Total Invested Amount ({currency === 'USD' ? '$' : '₹'})</Label>
            <Input id="investedAmount" name="investedAmount" defaultValue={asset && displayAmount(asset.investedAmount, currency)} type="number" step="0.01" min="0" placeholder="0.00" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentValue">Current Market Value ({currency === 'USD' ? '$' : '₹'})</Label>
            <Input id="currentValue" name="currentValue" defaultValue={asset && displayAmount(asset.currentValue, currency)} type="number" step="0.01" min="0" placeholder="0.00" required />
          </div>

          <DialogFooter className="pt-4">
            {asset && (
              <Button type="button" variant="destructive" disabled={isPending} onClick={() => {
                if (window.confirm('Remove ' + asset.name + ' from your assets? This cannot be undone.')) {
                  void run(() => removeAsset(asset.id));
                }
              }}>Remove</Button>
            )}
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Asset
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
