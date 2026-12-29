import { chromium, expect, type Page } from '@playwright/test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { existsSync } from 'node:fs';

async function checkSite(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 500) errors.push(response.status() + ' ' + response.url());
  });
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const visit = async (path: string) => {
    const res = await page.goto(path, { waitUntil: 'load', timeout: 30000 });
    expect(res?.status(), path).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  };
  const checkWidth = async () => {
    const overflow = await page.locator('html').evaluate(root => root.scrollWidth - innerWidth);
    expect(overflow, 'Horizontal overflow at ' + page.url()).toBeLessThanOrEqual(1);
  };
  const password = randomBytes(18).toString('hex');
  const login = async () => {
    await page.getByLabel('Email', { exact: true }).fill('example@example.com');
    await page.getByLabel('Password', { exact: true }).fill(password);
    await button('Log in').click();
  };
  expect((await page.request.get('/api/chat')).status()).toBe(401);
  await visit('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await visit('/register');
  await page.getByLabel('Name', { exact: true }).fill('Site Check');
  await page.getByLabel('Email', { exact: true }).fill('Example@example.com');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('checkbox').check();
  await button('Sign Up').click();
  await expect(page).toHaveURL(/\/login/);
  await login();
  await expect(page).toHaveURL(/\/onboarding/);
  await button('Log out').click();
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get('/api/chat')).status()).toBe(401);
  await login();
  await page.getByLabel('Age', { exact: true }).fill('24');
  await page.getByLabel('Occupation').fill('Designer');
  await button('Next').click();
  await page.getByLabel(/Average Monthly Income/).fill('40000');
  await button('Next').click();
  await page.getByLabel(/Food & Groceries/).fill('3200');
  await button('Next').click();
  await page.getByLabel(/Total Bank Balance/).fill('12000');
  await button('Next').click();
  await button('Complete Setup').click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator('.metric-grid')).toContainText('₹12,000');
  console.log('Registration, sign-out, login and setup passed');

  await visit('/dashboard/settings');
  await page.getByLabel(/Bank balance/).fill('13200');
  await page.getByLabel(/Outstanding debt/).fill('1200');
  await page.getByLabel('Food', { exact: true }).fill('4250');
  await button('Save changes').click();
  await expect(page.getByText('Settings saved')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/Outstanding debt/)).toHaveValue('1200');
  await expect(page.getByLabel(/Bank balance/)).toHaveValue('13200');
  await button('Ask AI Advisor').click();
  await button('What is my net worth and monthly budget?').click();
  const panel = page.getByRole('dialog');
  await expect(panel).toContainText('From your dashboard');
  await expect(panel).toContainText('₹12,000');
  await expect(panel).toContainText('₹4,250');
  await panel.getByLabel('Your question').fill('What is a budget?');
  await button('Send message').click();
  await expect(button('Send to cloud')).toBeVisible();
  if (process.env.TEST_LIVE_AI === '1') {
    const reply = page.waitForResponse(r => r.url().endsWith('/api/chat') && r.request().method() === 'POST');
    await button('Send to cloud').click();
    const response = await reply;
    expect(response.status()).toBe(200);
    expect(response.headers()['x-ai-provider']).toBe('gemini');
    expect((await response.text()).length).toBeGreaterThan(25);
    console.log('Live Gemini generation passed');
  } else {
    await button('Cancel').click();
  }
  console.log('Balances, budget and advisor passed');

  await visit('/dashboard/goals');
  const contribution = page.getByLabel('Amount for Emergency Fund');
  await contribution.fill('100000');
  await button('Add').click();
  await expect(page.getByText('Goal reached. Nice work!')).toBeVisible();
  await contribution.fill('250');
  await button('Withdraw').click();
  await expect(page.getByText(/₹99,750 of/)).toBeVisible();
  await page.getByTitle('Pause goal').click();
  await expect(contribution).toHaveCount(0);
  await page.getByTitle('Resume goal').click();
  await expect(contribution).toBeVisible();
  await visit('/investments');
  await button('Add asset').click();
  await page.getByLabel('Asset Name or Ticker').fill('Sample fund');
  await page.getByLabel(/Total Invested Amount/).fill('1000');
  await page.getByLabel(/Current Market Value/).fill('1200');
  await button('Save Asset').click();
  await expect(page.getByText('Sample fund')).toBeVisible();
  await button('Edit').click();
  page.once('dialog', dialog => dialog.accept());
  await button('Remove').click();
  await expect(page.getByText('Sample fund')).toHaveCount(0);
  console.log('Goals and asset management passed');

  await page.setViewportSize({ width: 375, height: 800 });
  for (const route of ['/dashboard', '/dashboard/settings', '/dashboard/goals', '/investments']) {
    await visit(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await checkWidth();
  }
  await visit('/dashboard/transactions');
  await button('Add Transaction').click();
  await page.locator('#tx-amount').fill('125.50');
  await page.locator('#tx-date').fill('2001-02-03');
  await page.locator('#tx-description').fill('Old expense');
  await button('Save').click();
  await expect(page.getByText('Old expense')).toBeVisible();
  await checkWidth();
  await page.getByRole('link', { name: 'Income', exact: true }).click();
  await expect(page.getByText('Nothing matches this filter.')).toBeVisible();
  await page.getByRole('link', { name: 'Expenses', exact: true }).click();
  page.once('dialog', dialog => dialog.accept());
  await button('Delete Old expense').click();
  await expect(page.getByText('Old expense')).toHaveCount(0);
  await button('Toggle navigation').click();
  await page.getByRole('switch', { name: 'Student Mode' }).click();
  await expect(page).toHaveURL(/\/student$/);
  await expect(page.getByText('Income this month')).toBeVisible();
  await checkWidth();
  await button('Log Out').click();
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get('/api/chat')).status()).toBe(401);
  console.log('Mobile history, student mode and logout passed');
  await visit('/dashboard/news');
  await expect(page).toHaveURL(/\/login/);
  await login();
  await expect(page).toHaveURL(/\/dashboard\/news$/);
  await expect(page.getByRole('heading', { name: 'Market News' })).toBeVisible();
  console.log('Login returned to Market News');
  await checkWidth();
  await button('Toggle navigation').click();
  await button('Sign out').click();
  await expect(page).toHaveURL(/\/login/);
  await expect(button('Log in')).toBeVisible();
  expect((await page.request.get('/api/chat')).status()).toBe(401);
  console.log('Sidebar sign-out cleared the session');
  for (const route of ['/', '/effects', '/about', '/terms', '/privacy', '/login', '/register']) {
    await visit(route);
    await expect(page).toHaveURL(route);
    await expect(page.locator('main, form').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await checkWidth();
  }
  expect(errors).toEqual([]);
  console.log('Public pages passed');
}

async function run() {
  if (!existsSync('.next/BUILD_ID')) throw new Error('Run npm run build first.');
  const host = '127.0.0.1';
  const probe = createServer().listen(0, host);
  await once(probe, 'listening');
  const address = probe.address();
  probe.close();
  if (!address || typeof address === 'string') throw new Error('No test port');
  const baseURL = 'http://' + host + ':' + address.port;
  const db = await MongoMemoryServer.create();
  const app = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start',
    '--hostname', host, '--port', String(address.port)], {
    env: { ...process.env, NODE_ENV: 'production', MONGODB_URI: db.getUri('sitechecks'),
      AUTH_SECRET: randomBytes(32).toString('hex'), AUTH_URL: baseURL, NEXTAUTH_URL: baseURL, AI_PROVIDER: 'gemini',
      GEMINI_API_KEY: process.env.TEST_LIVE_AI === '1' ? process.env.GEMINI_API_KEY : 'test-only' },
    stdio: 'inherit',
  });
  try {
    await expect.poll(async () => {
      if (app.exitCode !== null) throw new Error('Test server stopped');
      return fetch(baseURL + '/login').then(r => r.status).catch(() => 0);
    }, { timeout: 45000 }).toBe(200);
    const browser = await chromium.launch({ channel: process.env.TEST_BROWSER_CHANNEL });
    try {
      const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' });
      page.setDefaultTimeout(12000);
      await checkSite(page);
    } finally {
      await browser.close();
    }
  } finally {
    if (app.exitCode === null && app.signalCode === null) {
      const stopped = once(app, 'exit');
      app.kill();
      await stopped;
    }
    await db.stop();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
