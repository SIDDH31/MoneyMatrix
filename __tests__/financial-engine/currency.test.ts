import { it, expect, describe } from 'vitest';
import {
  formatCurrency,
  toRupees,
  normalizeMoneyFields,
} from '../../src/lib/financial-engine/personal-finance';
describe('Display currency and data entry', () => {
  it('round trips dollar entries through INR storage', () => {
    expect(toRupees(100, 'USD')).toBe(8300);
    expect(formatCurrency(toRupees(100, 'USD'), 'USD')).toBe('$100');
    expect(formatCurrency(toRupees(0.01, 'USD'), 'USD')).toBe('$0.01');
  });
  it('preserves paise and rupee amounts', () => {
    expect(formatCurrency(toRupees(0.49, 'INR'), 'INR')).toBe('₹0.49');
  });
  it('only converts populated monetary inputs', () => {
    const data = new FormData();
    data.set('targetAmount', '10.01');
    data.set('currentAmount', '');
    data.set('name', '100');
    normalizeMoneyFields(data, 'USD', ['targetAmount', 'currentAmount']);
    expect(Object.fromEntries(data)).toEqual({ targetAmount: '830.83', currentAmount: '', name: '100' });
  });
});

it('preserves the original INR balance when a rounded USD field was untouched', async () => {
  const { editedAmount, displayAmount } = await import('../../src/lib/financial-engine/personal-finance');
  expect(editedAmount(12345.67, displayAmount(12345.67, 'USD'), 'USD')).toBe(12345.67);
  expect(editedAmount(12345.67, 200, 'USD')).toBe(16600);
});
