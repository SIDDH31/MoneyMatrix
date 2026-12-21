import { Brand } from '@/components/layout/brand';
import { ParticleScatter } from '@/components/effects/particle-scatter';
export default function AccessLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="access">
      <div className="access-art marketing">
        <Brand />
        <ParticleScatter />
        <p>
          Your money.
          <br />
          <span>Smarter decisions.</span>
        </p>
      </div>
      <div className="access-form">
        <div className="lg:hidden">
          <Brand />
        </div>
        {children}
      </div>
    </main>
  );
}
