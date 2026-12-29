import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Play, Check, Sparkles, TrendingUp } from 'lucide-react';
import { ParticleScatter } from '@/components/effects/particle-scatter';

function Wave() {
  return (
    <svg
      aria-hidden="true"
      className="mm-wave"
      viewBox="0 0 960 620"
      preserveAspectRatio="none"
      fill="none"
    >
      <defs>
        <linearGradient id="flow">
          <stop stopColor="#1dee94" stopOpacity="0" />
          <stop offset=".35" stopColor="#21c38d" />
          <stop offset=".75" stopColor="#61ffc3" />
          <stop offset="1" stopColor="#3ce793" stopOpacity=".18" />
        </linearGradient>
      </defs>
      {Array.from({ length: 55 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${355 + i * 3} Q190 ${320 + i * 6} 365 ${446 - i * 2} T680 ${315 + i * 3} Q840 ${135 + i * 9} 990 ${154 + i * 2}`}
          stroke="url(#flow)"
          strokeDasharray={i % 7 ? '1 5' : undefined}
          strokeWidth={i % 7 ? '1.8' : '.65'}
          opacity={0.21 + (i % 6) * 0.035}
        />
      ))}
    </svg>
  );
}
export function Hero() {
  return (
    <section className="mm-hero">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <Link href="/#ai" className="hero-tag">
            <Sparkles size={15} /> AI-powered personal finance <ArrowUpRight size={14} />
          </Link>
          <h1>
            Your money.
            <br />
            <span>
              Smarter <br />
              decisions.
            </span>
          </h1>
          <p>
            Track expenses, plan investments and reach your goals with dashboard insights and optional AI explanations.
          </p>
          <div className="hero-actions">
            <Link className="mm-btn" href="/register">
              Start for free <ArrowRight size={19} />
            </Link>
            <Link href="#preview" className="mm-btn secondary">
              <Play size={15} fill="currentColor" />
              View demo
            </Link>
          </div>
          <div className="free-note">
            <Check size={15} /> No credit card required <i /> For adults 18+
          </div>
        </div>
        <div
          className="hero-art"
          role="img"
          aria-label="Interactive MoneyMatrix mark with sample net worth and savings progress"
        >
          <div className="art-grid" />
          <Wave />
          <ParticleScatter />
          <div className="glass-stat stat-worth">
            <div>
              <TrendingUp size={16} /> Example net worth
            </div>
            <strong>₹12,45,000</strong>
            <span>
              <ArrowUpRight size={13} />
              4.2% <small>this month</small>
            </span>
            <svg viewBox="0 0 94 45" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="spark" x2="0" y2="1">
                  <stop stopColor="#5ef9ae" stopOpacity=".4" />
                  <stop offset="1" stopColor="#5ef9ae" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M1 34L12 26L19 29L29 19L37 22L44 13L54 19L61 18L69 9L78 14L91 3V45H1Z"
                fill="url(#spark)"
              />
              <path
                d="M1 34L12 26L19 29L29 19L37 22L44 13L54 19L61 18L69 9L78 14L91 3"
                stroke="#73ffb7"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="glass-stat stat-goal">
            <div className="goal-ring">
              <b>80%</b>
            </div>
            <div>
              Savings goal<strong>₹80,000</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
