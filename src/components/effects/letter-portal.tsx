'use client';
import { ScrollFrame } from './scroll-frame';
import { StoryImage } from './story-image';
import { useId } from 'react';
export function LetterPortal() {
  const id = useId();
  return (
    <ScrollFrame
      name="portal"
      paint={(el, p) => el.style.setProperty('--zoom', String(1 + Math.pow(p, 3) * 21))}
    >
      <StoryImage index={3} />
      {/* Keep the centre of the viewport inside the M even on portrait screens. */}
      <svg viewBox="0 62.5 600 450" aria-hidden="true">
        <defs>
          <mask id={id}>
            <rect x="-900" y="-900" width="2400" height="2400" fill="white" />
            <path fill="black" d="M110 365V85H193L300 230L407 85H490V365H402V230L300 365L198 230V365Z" />
          </mask>
        </defs>
        <rect x="-900" y="-900" width="2400" height="2400" fill="#081411" mask={'url(#' + id + ')'} />
      </svg>
      <h3>MoneyMatrix</h3>
    </ScrollFrame>
  );
}
