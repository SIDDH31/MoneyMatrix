import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { effects } from '@/components/effects/config';
import { ParticleScatter } from '@/components/effects/particle-scatter';
import { JellyScroll } from '@/components/effects/jelly-scroll';
import { BlueprintReveal } from '@/components/effects/blueprint-reveal';
import { VariantSpin } from '@/components/effects/variant-spin';
import { GravityPage } from '@/components/effects/gravity-page';
import { ExplodedView } from '@/components/effects/exploded-view';
import { PageRoad } from '@/components/effects/page-road';
import { PhotoTunnel } from '@/components/effects/photo-tunnel';
import { SpiralGallery } from '@/components/effects/spiral-gallery';
import { LetterPortal } from '@/components/effects/letter-portal';
import './lab.css';

export const metadata = { title: 'Motion Lab | MoneyMatrix' };
const scenes = [
  [
    'particles',
    'Particle scatter',
    'Move across the mark or tap it to scatter the dots.',
    <ParticleScatter key="m" />,
  ],
  [
    'blueprint',
    'Blueprint reveal',
    'Move across the dashboard or drag the slider to reveal the design.',
    <BlueprintReveal key="b" />,
  ],
  [
    'gravity',
    'Gravity page',
    'Drop the categories, then drag them around. Rebuild to start over.',
    <GravityPage key="g" />,
  ],
  [
    'exploded',
    'Exploded view',
    'Scroll to separate the layers of your financial overview.',
    <ExplodedView key="e" />,
  ],
  [
    'jelly',
    'Jelly scroll',
    'Scroll past the cards to see them flex and settle.',
    <div key="j" className="jelly-set">
      {['Plan', 'Save', 'Invest'].map((label) => (
        <JellyScroll key={label}>{label}</JellyScroll>
      ))}
    </div>,
  ],
  ['road', 'Page road', 'Follow the milestones as you scroll.', <PageRoad key="r" />],
  ['variants', 'Variant spin', 'Swipe the card or choose a different view.', <VariantSpin key="v" />],
  ['tunnel', 'Photo tunnel', 'Scroll through the things you’re planning for.', <PhotoTunnel key="t" />],
  [
    'spiral',
    'Spiral gallery',
    'Drag or scroll to rotate. Select a photo to explore that topic.',
    <SpiralGallery key="s" />,
  ],
  ['portal', 'Letter portal', 'Scroll through the MoneyMatrix mark.', <LetterPortal key="p" />],
] as const;
export default function Lab() {
  const visible = scenes.filter(([key]) => effects[key]);
  return (
    <div className="marketing">
      <Navbar />
      <main className="lab shell">
        <div className="kicker">MoneyMatrix / Interactive</div>
        <h1>Motion lab</h1>
        <nav aria-label="Jump to effect">
          {visible.map(([id, label]) => (
            <a key={id} href={'#' + id}>
              {label}
            </a>
          ))}
        </nav>
        {visible.map(([id, title, hint, scene], i) => (
          <section key={id} id={id}>
            <span className="kicker">
              {String(i + 1).padStart(2, '0')} / {visible.length}
            </span>
            <h2>{title}</h2>
            <p>{hint}</p>
            {scene}
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
