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
  dbInsights: AIInsight[];
  financialContext: {
    savingsRate: number;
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

  // Savings rate insight
  if (ctx.monthlyIncome > 0 && ctx.monthlyExpenses > 0 && ctx.savingsRate < 10) {
    insights.push({
      id: 'plan-savings-low',
      type: 'SAVINGS_TIP',
      title: 'Boost Your Savings',
      content: `Your monthly plan leaves ${ctx.savingsRate}% for savings. Review the largest budget categories in Settings.`,
      isRead: false,
      createdAt: now,
    });
  } else if (ctx.monthlyExpenses > 0 && ctx.savingsRate >= 20) {
    insights.push({
      id: 'plan-savings-great',
      type: 'SAVINGS_TIP',
      title: 'Great Savings Habits! 🎉',
      content: `Your monthly plan leaves ${ctx.savingsRate}% for savings. Compare this with your recorded cash flow.`,
      isRead: false,
      createdAt: now,
    });
  }

  // Debt insight
  if (ctx.totalLiabilities > 0 && ctx.monthlyIncome > 0) {
    const debtToIncome = ctx.totalLiabilities / (ctx.monthlyIncome * 12);
    if (debtToIncome > 0.5) {
      insights.push({
        id: 'plan-debt-high',
        type: 'BUDGET_ALERT',
        title: 'Debt vs. planned income',
        content: `Your total debt is ${Math.round(debtToIncome * 100)}% of annual income. Consider the avalanche method (paying high-interest debt first) to reduce your burden faster.`,
        isRead: false,
        createdAt: now,
      });
    }
  }

  // Investment insight
  if (!ctx.hasInvestments) {
    insights.push({
      id: 'plan-invest',
      type: 'INVESTMENT_SUGGESTION',
      title: 'Start Your Investment Journey',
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
    title: 'The 50/30/20 Rule',
    content: 'A popular budgeting framework: allocate 50% of income to needs, 30% to wants, and 20% to savings and debt repayment. It\'s a great starting point for budget planning.',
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

export function AIInsights({ dbInsights, financialContext }: AIInsightsProps) {
  // Use DB insights if available, otherwise show calculated plan insights
  const insights = dbInsights.length > 0 ? dbInsights : planInsights(financialContext);

  return (
    <div className="border rounded-xl bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          <h3 className="text-base font-medium">Plan insights</h3>
        </div>
        {dbInsights.length === 0 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
            Based on your plan
          </span>
        )}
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
