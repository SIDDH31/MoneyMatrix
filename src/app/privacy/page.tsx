import type { Metadata } from 'next';
import { StaticPage } from '@/components/layout/static-page';

export const metadata: Metadata = {
  title: 'Privacy Policy | MoneyMatrix',
  description: 'How MoneyMatrix handles your data.',
};

export default function PrivacyPage() {
  return (
    <StaticPage title="Privacy Policy">
      <p>This page explains what MoneyMatrix stores and how it is used.</p>
      <h2>What we store</h2>
      <ul>
        <li><strong>Account:</strong> your name, email and a hashed password (passwords are never stored in plain text).</li>
        <li><strong>Financial profile:</strong> the age, occupation, income, expenses, balances, assets, debts, goals and transactions you enter. Earlier accounts may still have answers from a discontinued risk quiz.</li>
        <li><strong>Preferences:</strong> currency and Student Mode.</li>
      </ul>
      <p>MoneyMatrix does not connect to your bank and never asks for bank, card or UPI credentials.</p>
      <h2>The AI Financial Advisor</h2>
      <p>
        Dashboard lookups run on the MoneyMatrix server. We ask before sending each general question to the named
        provider (Google Gemini by default). Only the current question and educational instructions are sent.
        We exclude account records, saved balances and previous messages. Never type personal or sensitive information.
        The provider may log or review prompts and use them to improve its models depending on the service tier.
        See <a href="https://ai.google.dev/gemini-api/terms">Google’s API terms</a>.
        MoneyMatrix stores request counts for usage limits, without saving chat text in the account database.
      </p>
      <h2>Market news</h2>
      <p>Headlines come from publishers&apos; public RSS feeds. Opening a story takes you to the publisher&apos;s website, whose own privacy policy applies.</p>
      <h2>Sharing</h2>
      <p>Your data is not sold or shared with advertisers. It is used only to run the features described above.</p>
      <h2>Your choices</h2>
      <p>You can edit your profile and income in Settings, and delete goals and transactions at any time.</p>
    </StaticPage>
  );
}
