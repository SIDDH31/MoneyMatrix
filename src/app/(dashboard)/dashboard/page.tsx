import { cashHistory } from '@/lib/cash-history';
import { Suspense } from 'react';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/mongoose';
import { Profile, BankAccount, Asset, Liability, FinancialGoal, Budget, AIInsight } from '@/lib/models';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';

import { DashboardHeader } from '@/components/dashboard/header';
import { OverviewCards } from '@/components/dashboard/overview-cards';
import { NetWorthChart } from '@/components/dashboard/net-worth-chart';
import { CashFlowChart } from '@/components/dashboard/cash-flow-chart';
import { ExpenseAnalysis } from '@/components/dashboard/expense-analysis';
import { HealthScoreDisplay } from '@/components/dashboard/health-score';
import { GoalsSection } from '@/components/dashboard/goals-section';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { NewsFeed } from '@/components/dashboard/news/news-feed';
import { getLatestNews } from '@/lib/news';
import Link from 'next/link';

import { summarizePlan } from '@/lib/financial-engine/summary';
import mongoose from 'mongoose';

export const metadata: Metadata = {
  title: 'Dashboard | MoneyMatrix',
  description: 'Your financial command center',
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const userId = session.user.id;

  await connectDB();

  // Fetch all data in parallel
  const [profile, bankAccounts, assets, liabilities, goals, budgets, months, aiInsights] =
    await Promise.all([
      Profile.findOne({ userId }).lean(),
      BankAccount.find({ userId, isActive: true }).lean(),
      Asset.find({ userId }).lean(),
      Liability.find({ userId }).lean(),
      FinancialGoal.find({ userId }).sort({ createdAt: -1 }).lean(),
      Budget.find({ userId, isActive: true }).lean(),
      cashHistory(userId),
      AIInsight.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  // If no profile, redirect to onboarding
  if (!profile) {
    redirect('/onboarding');
  }

  // Fetch user name separately (Auth.js stores in 'users' collection)
  if (profile.studentMode) redirect('/student');
  const db = mongoose.connection.db;
  let userName: string | null = null;
  if (db) {
    try {
      const userDoc = await db
        .collection('users')
        .findOne({ _id: new mongoose.Types.ObjectId(userId) }, { projection: { name: 1 } });
      userName = (userDoc?.name as string) ?? null;
    } catch {
      // userId may not be an ObjectId in some adapter versions
    }
  }

  // ─── Compute derived values ───────────────────────────
  const {
    totalBankBalance, totalInvestments, totalSavings, totalOtherAssets, totalAssetValue,
    totalLiabilityValue, monthlyIncome, monthlyExpenses, savingsRate, monthlySavingCapacity,
    healthScore,
  } = summarizePlan({ profile, bankAccounts, assets, liabilities, goals, budgets });

  // ─── Budget breakdown for charts ──────────────────────
  const budgetBreakdown = budgets.map((b) => ({
    category: b.category,
    limit: b.limit,
  }));

  // Serialize Mongoose docs for passing to Client Components
  const serializedGoals = goals.map((g) => ({
    ...g,
    _id: g._id.toString(),
    id: g._id.toString(),
    deadline: g.deadline ? new Date(g.deadline).toISOString() : null,
    createdAt: (g.createdAt ? new Date(g.createdAt) : new Date()).toISOString(),
    updatedAt: (g.updatedAt ? new Date(g.updatedAt) : new Date()).toISOString(),
  }));

  const serializedAiInsights = aiInsights.map((i) => ({
    ...i,
    _id: i._id.toString(),
    id: i._id.toString(),
    createdAt: (i.createdAt ? new Date(i.createdAt) : new Date()).toISOString(),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <DashboardHeader userName={userName} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-medium">This month</h2>
        <Link
          className="text-sm text-primary hover:underline font-medium"
          href="/dashboard/transactions"
        >
          Manage transactions →
        </Link>
      </div>
      <OverviewCards
        actual={months[11]}
        totalAssets={totalAssetValue}
        totalLiabilities={totalLiabilityValue}
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
      />

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <NetWorthChart
          totalAssets={totalAssetValue}
          totalLiabilities={totalLiabilityValue}
          bankBalance={totalBankBalance}
          investments={totalInvestments}
          savings={totalSavings}
          otherAssets={totalOtherAssets}
        />
        <CashFlowChart months={months} />
      </div>

      {/* Analysis Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ExpenseAnalysis budgets={budgetBreakdown} />
        <HealthScoreDisplay result={healthScore} />
      </div>

      {/* Goals & Insights Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GoalsSection
          goals={serializedGoals as Parameters<typeof GoalsSection>[0]['goals']}
          monthlySavingCapacity={monthlySavingCapacity}
        />
        <AIInsights
          dbInsights={serializedAiInsights as Parameters<typeof AIInsights>[0]['dbInsights']}
          financialContext={{
            savingsRate,
            monthlyIncome,
            monthlyExpenses,
            totalLiabilities: totalLiabilityValue,
            goalCount: goals.length,
            hasInvestments: totalInvestments > 0,
          }}
        />
      </div>

      {/* Market headlines */}
      <Suspense fallback={<div className="h-32 bg-muted rounded-xl animate-pulse" />}>
        <Headlines />
      </Suspense>
    </div>
  );
}
async function Headlines() {
  const news = await getLatestNews({ limit: 5 });
  if (!news.items.length) return null;
  return (
    <section className="rounded-2xl border bg-card px-5 pt-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Market headlines</h2>
        <Link href="/dashboard/news" className="text-sm font-medium text-primary hover:underline">
          See all
        </Link>
      </div>
      <NewsFeed fetchedAt={news.fetchedAt} items={news.items} compact />
    </section>
  );
}
