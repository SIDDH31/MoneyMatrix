'use client';
import { useEffect, useRef, useState } from 'react';
import { useSimplified } from './use-scene';

const tags = [
  'Income',
  'Rent',
  'Groceries',
  'Savings',
  'Tuition',
  'Transport',
  'Travel',
  'Emergency fund',
  'Investments',
  'Goals',
];
export function GravityPage() {
  const stage = useRef<HTMLDivElement>(null);
  const [fallen, setFallen] = useState(false);
  const [error, setError] = useState(false);
  const simple = useSimplified();
  useEffect(() => {
    const el = stage.current;
    if (!el || !fallen || simple) return;
    let disposed = false;
    let cleanup = () => {};
    import('matter-js')
      .then(({ default: M }) => {
        if (disposed) return;
        const width = el.clientWidth,
          height = el.clientHeight;
        const items = Array.from(el.querySelectorAll('span'));
        const engine = M.Engine.create({ enableSleeping: true });
        const wall = (x: number, y: number, w: number, h: number) =>
          M.Bodies.rectangle(x, y, w, h, { isStatic: true });
        const blocks = items.map((item) => {
          const x = item.offsetLeft + item.offsetWidth / 2,
            y = item.offsetTop + item.offsetHeight / 2;
          const body = M.Bodies.rectangle(x, y, item.offsetWidth, item.offsetHeight, {
            restitution: 0.42,
            friction: 0.4,
          });
          M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.09);
          return { item, x, y, body };
        });
        M.Composite.add(engine.world, [
          ...blocks.map((b) => b.body),
          wall(width / 2, height + 25, width, 50),
          wall(-25, height / 2, 50, height),
          wall(width + 25, height / 2, 50, height),
          wall(width / 2, -25, width, 50),
        ]);
        let drag: ReturnType<typeof M.Constraint.create> | undefined;
        let frame = 0,
          last = 0,
          visible = false;
        function animate(now: number) {
          frame = 0;
          if (!visible) return;
          M.Engine.update(engine, Math.min(1000 / 60, now - last));
          last = now;
          for (const { item, x, y, body } of blocks) {
            item.style.transform =
              'translate(' +
              (body.position.x - x) +
              'px,' +
              (body.position.y - y) +
              'px) rotate(' +
              body.angle +
              'rad)';
          }
          if (drag || blocks.some((b) => !b.body.isSleeping)) frame = requestAnimationFrame(animate);
        }
        const wake = () => {
          if (visible && !frame) frame = requestAnimationFrame(animate);
        };
        const point = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        const down = (e: PointerEvent) => {
          const block = blocks.find((b) => b.item === e.target);
          if (!block || drag) return;
          el.setPointerCapture(e.pointerId);
          M.Sleeping.set(block.body, false);
          drag = M.Constraint.create({
            bodyB: block.body,
            pointA: point(e),
            length: 0,
            stiffness: 0.16,
            damping: 0.22,
          });
          M.Composite.add(engine.world, drag);
          wake();
        };
        const move = (e: PointerEvent) => {
          if (drag) drag.pointA = point(e);
        };
        const up = () => {
          if (drag) M.Composite.remove(engine.world, drag);
          drag = undefined;
        };
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) wake();
          else up();
        });
        const resize = new ResizeObserver(() => {
          if (width !== el.clientWidth || height !== el.clientHeight) setFallen(false);
        });
        resize.observe(el);
        io.observe(el);
        el.addEventListener('pointerdown', down);
        el.addEventListener('pointermove', move);
        el.addEventListener('lostpointercapture', up);
        cleanup = () => {
          cancelAnimationFrame(frame);
          io.disconnect();
          resize.disconnect();
          el.removeEventListener('pointerdown', down);
          el.removeEventListener('pointermove', move);
          el.removeEventListener('lostpointercapture', up);
          M.Composite.clear(engine.world, false);
          M.Engine.clear(engine);
          items.forEach((item) => item.style.removeProperty('transform'));
        };
      })
      .catch(() => {
        if (!disposed) {
          setFallen(false);
          setError(true);
        }
      });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [fallen, simple]);
  return (
    <div className="gravity">
      <div ref={stage} data-fallen={fallen} data-simple={simple}>
        {tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <button
        className="lab-action"
        onClick={() => {
          setError(false);
          setFallen(!fallen);
        }}
      >
        {fallen ? 'Rebuild page' : 'Drop the page'}
      </button>
      {error && <p role="status">Physics unavailable. Please try again.</p>}
    </div>
  );
}
