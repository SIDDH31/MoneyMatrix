import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticPage } from '@/components/layout/static-page';

export const metadata: Metadata = {
  title: 'About | MoneyMatrix',
  description: 'What MoneyMatrix is and who it is for.',
};

export default function AboutPage() {
  return (
    <StaticPage title="About MoneyMatrix">
      <p>
        MoneyMatrix is a personal finance platform built for adult students and professionals in India. It brings your
        income, spending, savings goals and investments into one dashboard, and explains them in plain language.
      </p>
      <h2>What you can do</h2>
      <ul>
        <li>See your net worth, savings rate and your available cash at a glance.</li>
        <li>Set savings goals and track your progress toward them.</li>
        <li>Log income and expenses to see where your money goes each month.</li>
        <li>Track investments and model growth with the compound-interest simulator.</li>
        <li>Look up your dashboard figures and request optional cloud explanations of financial topics.</li>
        <li>Read the latest market headlines from Indian financial newspapers.</li>
        <li>Switch to Student Mode for a simpler view built around stipends and allowances.</li>
      </ul>
      <h2 id="calculations">How we calculate your figures</h2>
      <p>These are estimates based on manual entries. Monthly totals follow UTC calendar months. Transactions track cash flow separately from balances. Keep balances up to date and count each asset only once.</p>
      <ul>
        <li><strong>Net worth</strong> adds active bank balances and asset values, then subtracts outstanding debts. Goal balances are tracking entries and do not add to assets. <a href="https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/figure-out-your-finances">Investor.gov</a></li>
        <li><strong>Recorded savings rate</strong> divides income minus expenses by income and multiplies by 100. Use take-home income. Missing income makes the rate unavailable. The plan uses expected income and budget limits separately. <a href="https://www.bea.gov/data/income-saving/personal-saving-rate">BEA definition</a></li>
        <li><strong>Cash coverage</strong> divides active bank balances plus cash equivalents by the planned monthly budget. This assumes those funds are available. <a href="https://syndication.finra.org/content/how-prepare-and-survive-financial-hardship">FINRA emergency savings guidance</a></li>
        <li><strong>Investment change</strong> divides current value minus invested cost by that cost. It excludes distributions, fees and taxes. Zero cost gives no percentage. For opening investments entered without a cost we assume cost equals the opening value until edited. <a href="https://syndication.finra.org/content/key-concepts-return-and-rate-return">FINRA on returns</a></li>
        <li><strong>Projections</strong> assume a constant nominal annual rate divided by 12, with deposits at the beginning of each month. The goal planner treats existing savings as cash and uses calendar months until the target. Rates are hypothetical. See <a href="https://support.microsoft.com/en-us/excel/functions/fv-function">FV</a>, <a href="https://support.microsoft.com/en-us/excel/functions/pmt-function">PMT</a> and the <a href="https://investor.sebi.gov.in/calculators/sip_calculator.html">SEBI calculator</a>.</li>
        <li><strong>Currency</strong> uses INR storage and a fixed conversion of ₹92.84 per USD for display and entry. This is the <a href="https://fred.stlouisfed.org/series/DEXINUS">24 December 2026 Federal Reserve reference</a>. It is not a live quote.</li>
      </ul>
      <h2>Financial education</h2>
      <p>
        MoneyMatrix is an educational tool. Its calculations, projections and AI answers are informational and are not
        a substitute for advice from a SEBI-registered investment adviser.
      </p>
      <h2>Contact</h2>
      <p>
        MoneyMatrix is an open project. Questions, bugs and ideas are welcome as issues on{' '}
        <Link href="https://github.com/SIDDH31/MoneyMatrix" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
          GitHub
        </Link>
        .
      </p>
    </StaticPage>
  );
}
