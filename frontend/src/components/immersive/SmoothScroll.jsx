import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import { prefersReducedMotion } from '../../lib/capabilities.js';
import { gsap, ScrollTrigger } from '../../lib/gsap.js';

/**
 * Rolagem suave (Lenis) sincronizada com o GSAP: as animações de scroll ficam sem "tremidas".
 * No celular, o toque continua nativo (mais natural e econômico); a suavização é para roda/trackpad.
 * Desligada para quem pediu "reduzir movimento". Também trata os links #ancora do menu.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      const hash = link?.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      // espera o menu do celular fechar (ele trava o scroll enquanto está aberto)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          lenis.scrollTo(target, { offset: hash === '#inicio' ? 0 : -64, duration: 1.4 });
          history.replaceState(null, '', hash);
        }),
      );
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
