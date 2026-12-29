import { Lightbulb, TrendingUp, PiggyBank, AlertTriangle, BookOpen, Target } from 'lucide-react';

interface AIInsight {
  id: string;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  createdAt: Date | string;
}

interface AIInsightsProps {
  financialContext: {
    savingsRate: number | null;
    monthlyIncome: number;
    monthlyExpenses: number;
    totalLiabilities: number;
    goalCount: number;
    hasInvestments: boolean;
  };
}

// ─────────────────────────────────────────────────────────
// Plan insights (deterministic, no LLM)
// ─────────────────────────────────────────────────────────
function planInsights(ctx: AIInsightsProps['financialContext']): AIInsight[] {
  const insights: AIInsight[] = [];
  const now = new Date();

  if (ctx.savingsRate !== null && ctx.monthlyExpenses > 0) {
    const deficit = ctx.monthlyExpenses > ctx.monthlyIncome;
    insights.push({
      id: 'plan-net', type: deficit ? 'BUDGET_ALERT' : 'SAVINGS_TIP',
      title: deficit ? 'Budget exceeds income' : 'Budget compared with income',
      content: deficit
        ? 'Your planned spending exceeds income by ' + Math.abs(ctx.savingsRate) + '% of planned income.'
        : 'Your plan leaves ' + ctx.savingsRate + '% of income unallocated. Compare this with your recorded cash flow.',
      isRead: false, createdAt: now,
    });
  }
  if (ctx.totalLiabilities > 0) {
    insights.push({
      id: 'plan-debt', type: 'BUDGET_ALERT', title: 'Check outstanding debt',
      content: 'Review the balance in Settings after repayments. Logging a transaction does not change this balance.',
      isRead: false, createdAt: now,
    });
  }

  // Investment insight
  if (!ctx.hasInvestments) {
    insights.push({
      id: 'plan-invest',
      type: 'INVESTMENT_SUGGESTION',
      title: 'Tracking investments',
      content: 'No investments are recorded. Add an existing holding in Investments to track its value.',
      isRead: false,
      createdAt: now,
    });
  }

  // Goal insight
  if (ctx.goalCount === 0) {
    insights.push({
      id: 'plan-goals',
      type: 'GOAL_PROGRESS',
      title: 'Set Financial Goals',
      content: 'Choose a target amount and a date in Goals to see how much you need to save.',
      isRead: false,
      createdAt: now,
    });
  }

  // Educational insight (always show one)
  insights.push({
    id: 'plan-edu',
    type: 'EDUCATIONAL',
    title: 'Check your monthly plan',
    content: 'Compare your budget with expenses in Transactions. Missing entries can change your recorded savings rate.',
    isRead: false,
    createdAt: now,
  });

  return insights.slice(0, 4); // Max 4 insights
}

// ─────────────────────────────────────────────────────────
// UI Component
// ─────────────────────────────────────────────────────────

function getInsightIcon(type: string) {
  switch (type) {
    case 'SAVINGS_TIP': return <PiggyBank className="h-4 w-4 text-emerald-500" />;
    case 'INVESTMENT_SUGGESTION': return <TrendingUp className="h-4 w-4 text-blue-500" />;
    case 'BUDGET_ALERT': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    case 'GOAL_PROGRESS': return <Target className="h-4 w-4 text-violet-500" />;
    case 'EDUCATIONAL': return <BookOpen className="h-4 w-4 text-cyan-500" />;
    default: return <Lightbulb className="h-4 w-4 text-yellow-500" />;
  }
}

function getInsightBg(type: string) {
  switch (type) {
    case 'SAVINGS_TIP': return 'bg-emerald-500/10';
    case 'INVESTMENT_SUGGESTION': return 'bg-blue-500/10';
    case 'BUDGET_ALERT': return 'bg-orange-500/10';
    case 'GOAL_PROGRESS': return 'bg-violet-500/10';
    case 'EDUCATIONAL': return 'bg-cyan-500/10';
    default: return 'bg-yellow-500/10';
  }
}

export function AIInsights({ financialContext }: AIInsightsProps) {
  const insights = planInsights(financialContext);

  return (
    <div className="border rounded-xl bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          <h3 className="text-base font-medium">Plan insights</h3>
        </div>
      </div>

      <div className="space-y-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="group rounded-lg border p-4 transition-all hover:border-primary/20 hover:shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${getInsightBg(insight.type)}`}>
                {getInsightIcon(insight.type)}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-medium mb-1">{insight.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {insight.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
