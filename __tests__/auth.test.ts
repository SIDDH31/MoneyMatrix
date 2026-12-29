import { describe, expect, it } from 'vitest';
import { loginDestination } from '../src/lib/validations/auth';

describe('login destination', () => {
  it('returns to the requested page including known history filters', () => {
    expect(loginDestination('https://example.test/dashboard/news')).toBe('/dashboard/news');
    expect(loginDestination('/dashboard/transactions?type=INCOME&page=2&extra=1'))
      .toBe('/dashboard/transactions?type=INCOME&page=2');
    expect(loginDestination('/onboarding?mode=student')).toBe('/onboarding?mode=student');
  });

  it('uses the dashboard for missing, unknown or non-page destinations', () => {
    for (const input of [undefined, [], '/login', '/unknown', 'https://example.test/', '/api/chat']) {
      expect(loginDestination(input)).toBe('/dashboard');
    }
  });
});
