import type { advisorSnapshot } from './snapshot';

// Answer simple lookups from the same amounts shown on screen. Leave planning,
// hypothetical questions and explanations to the model.
export function lookupFigures(question: string, snapshot: ReturnType<typeof advisorSnapshot>) {
  const q = question.toLowerCase().trim();
  if (/^what (is|are) (a |an |the )?(budget|savings? rate|net worth|income|assets?|debt|investments?|expenses?|liabilities|cash flow)\??$/.test(q)) return;
  if (/\b(why|explain|help|should|could|would|can|if|advice|improve|increase|reduce|forecast|predict|recommend|compare|strategy|tips|diversified|enough|left|remaining|breakdown|average|per day|last|previous|past|next|week|year|yesterday|today|daily|weekly|annual|on track|how to|how do|when)\b|\d/.test(q)) return;
  if (!/\b(what|show|how much|give|tell|list|check|my|summarize)\b/.test(q) && q.length > 36) return;
  if (/\b(january|february|march|april|may|june|july|august|september|october|november|december|groceries|food|rent|housing|transport|shopping|education|subscriptions|entertainment|travel|goal|goals|target|ytd)\b/.test(q)) return;
  const lines: string[] = [];
  const add = (label: string, value: string | null) => {
    lines.push('- ' + label + ' **' + (value ?? 'Unavailable') + '**');
  };
  const actual = snapshot.recordedThisMonth;
  const plan = snapshot.monthlyPlan;
  if (/\bnet ?worth\b/.test(q)) add('Net worth', snapshot.netWorth);
  if (/\bassets?\b/.test(q)) add('Total assets', snapshot.assets);
  if (/\b(debts?|liabilities)\b/.test(q)) add('Outstanding debt', snapshot.debt);
  if (/\b(liquid savings|cash savings)\b/.test(q)) add('Bank balances and cash', snapshot.liquidSavings);
  if (/\b(investments?|portfolio value)\b/.test(q)) add('Investments', snapshot.investments);
  if (/\b(months of expenses|emergency fund coverage)\b/.test(q)) {
    add('Months of planned spending covered by cash', snapshot.monthsOfBudgetCovered?.toString() ?? null);
    return '**From your dashboard**\n\n' + lines.join('\n');
  }
  if (/\b(income|earned|earn)\b/.test(q)) {
    add('Income recorded this month', actual.income);
    add('Planned monthly income', plan.income);
  }
  if (/\b(spent|spend|spending|expenses?)\b/.test(q)) add('Expenses recorded this month', actual.expenses);
  if (/\bbudgets?\b/.test(q)) {
    add('Monthly budget', plan.budget);
    if (/\b(categories|largest|top|limits)\b/.test(q)) {
      for (const [category, limit] of plan.largestBudgets) add(category, limit);
    }
  }
  if (/\b(savings? rate|cash flow|net income|net savings|saved)\b/.test(q)) {
    add('Net recorded this month', actual.net);
    add('Recorded savings rate', actual.savingsRate);
  }
  if (/\b(saving capacity|potential savings)\b/.test(q)) add('Potential monthly savings', plan.potentialSavings);
  if (!lines.length) return;
  return '**From your dashboard**\n\n' + lines.join('\n');
}
