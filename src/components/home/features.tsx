import Link from 'next/link';
import { Wallet, ChartNoAxesCombined, Goal, Sparkles, ArrowUpRight } from 'lucide-react';
import { JellyScroll } from '../effects/jelly-scroll';
const features = [
  ['Expense tracking', 'Review your spending', Wallet, '/dashboard/transactions'],
  ['Investments', 'Explore your portfolio', ChartNoAxesCombined, '/investments'],
  ['Goal planning', 'Set your next target', Goal, '/dashboard/goals'],
  ['AI advisor', 'Ask about your finances', Sparkles, '/#ai'],
] as const;
export function Features() {
  return (
    <section className="shell mm-features" id="features" aria-label="Features">
      {features.map(([name, description, Icon, url]) => (
        <JellyScroll key={name}>
          <Link href={url}>
            <Icon size={25} strokeWidth={1.6} />
            <div>
              <h2>{name}</h2>
              <p>{description}</p>
            </div>
            <ArrowUpRight size={15} />
          </Link>
        </JellyScroll>
      ))}
    </section>
  );
}
