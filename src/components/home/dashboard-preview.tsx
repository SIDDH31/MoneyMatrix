import { BlueprintReveal } from '@/components/effects/blueprint-reveal';
import { VariantSpin } from '@/components/effects/variant-spin';
import { effects } from '@/components/effects/config';
export function DashboardPreview() {
  return (
    <section className="shell demo-block" id="preview">
      <div className="kicker">Interactive demo</div>
      <h2 className="display-head">See the whole picture.</h2>
      <p>
        Explore a sample dashboard.{' '}
        {effects.blueprint
          ? 'Drag the slider to switch between the blueprint and the finished view.'
          : ''}
      </p>
      <div className="demo-grid">
        <BlueprintReveal />
        <VariantSpin />
      </div>
    </section>
  );
}
