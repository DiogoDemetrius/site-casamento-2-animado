import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap.js';
import { prefersReducedMotion } from '../../lib/capabilities.js';

/**
 * Faixa de letreiro com tipografia grande que desliza de lado conforme a página rola.
 * Usada como transição entre seções.
 */
export default function Marquee({ items, tone = 'light', direction = 1 }) {
  const ref = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        trackRef.current,
        { xPercent: direction > 0 ? 0 : -30 },
        {
          xPercent: direction > 0 ? -30 : 0,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [direction]);

  const sequence = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee marquee--${tone}`} ref={ref} aria-hidden="true">
      <div className="marquee__track" ref={trackRef}>
        {sequence.map((item, i) => (
          <span key={i} className={`marquee__item ${i % 2 ? 'marquee__item--italic' : ''}`}>
            {item}
            <span className="marquee__dot">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
