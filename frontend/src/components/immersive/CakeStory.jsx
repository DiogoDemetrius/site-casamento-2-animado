import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap.js';
import { hasWebGL, prefersReducedMotion } from '../../lib/capabilities.js';
import Story from '../sections/Story.jsx';
import Spinner from '../ui/Spinner.jsx';
import { buildCakeTimeline, stepAt } from './cakeTimeline.js';

// O 3D (three.js) só é baixado quando a seção está chegando: a abertura do site fica leve.
const CakeScene = lazy(() => import('./CakeScene.jsx'));

/**
 * "Nossa história" imersiva: cada andar do bolo cai e encaixa enquanto a pessoa rola,
 * e o momento correspondente da história aparece ao lado. No fim, flores e alianças no topo.
 * Sem WebGL ou com "reduzir movimento", mostra a história em lista (seção clássica).
 */
export default function CakeStory({ items, settings, theme }) {
  const [supported] = useState(() => hasWebGL() && !prefersReducedMotion());
  const sectionRef = useRef(null);
  const progressRef = useRef({ target: 0 });
  const [step, setStep] = useState(-1);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);

  const moments = items.slice(0, 4);
  const tierCount = Math.max(1, moments.length);
  const timeline = useMemo(() => buildCakeTimeline(tierCount), [tierCount]);
  const colors = useMemo(
    () => ({ frosting: settings.cobertura, ribbon: settings.fita ?? theme.cores.acento, flowers: settings.flores }),
    [settings.cobertura, settings.fita, settings.flores, theme.cores.acento],
  );

  // Carrega a cena um pouco antes de a seção entrar na tela e pausa o 3D quando ela sai.
  useEffect(() => {
    if (!supported) return undefined;
    const node = sectionRef.current;
    const preload = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '150% 0px' });
    const visible = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    preload.observe(node);
    visible.observe(node);
    return () => {
      preload.disconnect();
      visible.disconnect();
    };
  }, [supported]);

  useLayoutEffect(() => {
    if (!supported) return undefined;
    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progressRef.current.target = self.progress;
        setStep(stepAt(self.progress, timeline));
      },
    });
    return () => trigger.kill();
  }, [supported, timeline]);

  if (!supported || items.length === 0) return <Story items={items} />;

  return (
    <section id="historia" ref={sectionRef} className="cake" aria-label="Nossa história">
      <div className="cake__stage">
        <div className="cake__canvas">
          {near && (
            <Suspense
              fallback={
                <div className="cake__loading">
                  <Spinner />
                </div>
              }
            >
              <CakeScene tierCount={tierCount} colors={colors} timeline={timeline} progressRef={progressRef} active={inView} />
            </Suspense>
          )}
        </div>

        <header className="cake__heading">
          <p className="cake__eyebrow">Nossa história</p>
          <h2 className="cake__title">{settings.titulo}</h2>
        </header>

        <div className="cake__story" aria-live="polite">
          {moments.map((item, i) => (
            <article key={item.titulo} className={`moment ${step === i ? 'is-active' : ''}`} aria-hidden={step !== i}>
              {item.foto && <img className="moment__photo" src={item.foto} alt="" loading="lazy" decoding="async" />}
              <div>
                <p className="moment__date">{item.data}</p>
                <h3 className="moment__title">{item.titulo}</h3>
                <p className="moment__text">{item.texto}</p>
              </div>
            </article>
          ))}
          <article className={`moment moment--final ${step === moments.length ? 'is-active' : ''}`} aria-hidden={step !== moments.length}>
            <h3 className="moment__title">{settings.final}</h3>
          </article>
        </div>

        <div className="cake__dots" aria-hidden="true">
          {[...moments, null].map((_, i) => (
            <span key={i} className={step === i ? 'is-active' : ''} />
          ))}
        </div>
      </div>
    </section>
  );
}
