import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, ShieldAlert, TrendingUp } from 'lucide-react';

interface EducationCardsProps {
  savingsRate: number | null;
  /** Monthly spend on subscriptions and entertainment */
  nonEssentialExpenses?: number;
  monthlyExpenses: number;
  monthlyIncome: number;
}

export function EducationCards({ savingsRate, monthlyExpenses, monthlyIncome, nonEssentialExpenses = 0 }: EducationCardsProps) {
  
  // Calculate dynamic insights based on student logic
  let insightText = '';
  if (!monthlyIncome) {
    insightText = "Add your expected income in Settings to compare it with your budget.";
  } else if (!monthlyExpenses) {
    insightText = "Set monthly limits in Settings to see how much your plan leaves for savings.";
  } else if (monthlyExpenses > monthlyIncome) {
    insightText = "Your budget exceeds your planned income. Try identifying subscriptions or wants you can cut back on.";
  } else if (savingsRate !== null && savingsRate < 10) {
    insightText = "Your current plan leaves less than 10% for savings. Review the categories in Settings.";
  } else {
    insightText = "Compare the savings in your plan with the net amount you recorded this month.";
  }

  // Real share of income going to subscriptions and entertainment
  const nonEssentialPercentage = monthlyIncome > 0 ? Math.round((nonEssentialExpenses / monthlyIncome) * 100) : 0;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Financial Education</CardTitle>
        <CardDescription>Learn the basics of personal finance.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-6">
        
        {/* Dynamic Insight */}
        <div className="flex gap-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
          <Lightbulb className="w-6 h-6 text-primary flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-sm mb-1">Your Personal Insight</h4>
            <p className="text-sm text-muted-foreground">
              {insightText}{nonEssentialExpenses > 0 && monthlyIncome > 0 && ` You budgeted about ${nonEssentialPercentage}% of your income on subscriptions and entertainment.`}
            </p>
          </div>
        </div>

        {/* Lesson: Emergency Fund */}
        <div className="flex gap-4">
          <div className="bg-muted p-2 rounded-lg h-fit">
            <ShieldAlert className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">What is an Emergency Fund?</h4>
            <p className="text-sm text-muted-foreground mt-1">
              It&apos;s a cash reserve kept specifically for unplanned expenses or financial emergencies.
              <a href="https://syndication.finra.org/content/how-prepare-and-survive-financial-hardship" className="underline">FINRA</a> suggests three to six months of expenses as a starting point. Your needs may differ.
            </p>
          </div>
        </div>

        {/* Lesson: Compound Interest */}
        <div className="flex gap-4">
          <div className="bg-muted p-2 rounded-lg h-fit">
            <TrendingUp className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">The Power of Compound Interest</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Compound interest means earning interest on principal and accumulated interest.
              Losses can also compound. Returns are uncertain.
            </p>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
