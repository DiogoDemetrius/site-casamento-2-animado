import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/gsap.js';
import { prefersReducedMotion } from '../../lib/capabilities.js';
import { formatLongDate } from '../../utils/format.js';
import Countdown from '../sections/Countdown.jsx';
import WaxSeal from './WaxSeal.jsx';

// Proporções do envelope e do convite (usadas no CSS e no cálculo da expansão).
const LETTER_WIDTH = 0.92;
const LETTER_HEIGHT = 0.86;
const LETTER_TOP = 0.07;

/**
 * Abertura imersiva: enquanto a pessoa rola, o lacre quebra, a aba abre, o convite sai do
 * envelope e se expande até virar a capa do site (nomes, data e contagem regressiva).
 * Com "reduzir movimento" ativado no aparelho, mostra direto a capa, sem animação.
 */
export default function EnvelopeIntro({ config, monogram }) {
  const { casal, evento, textos, imersivo } = config;
  const envelope = imersivo.envelope;

  const sectionRef = useRef(null);
  const refs = {
    hint: useRef(null),
    group: useRef(null),
    back: useRef(null),
    pocket: useRef(null),
    flap: useRef(null),
    sealLeft: useRef(null),
    sealRight: useRef(null),
    letter: useRef(null),
    letterContent: useRef(null),
    hero: useRef(null),
    heroContent: useRef(null),
  };
  const [staticMode] = useState(prefersReducedMotion);

  useLayoutEffect(() => {
    if (staticMode) return undefined;
    const r = Object.fromEntries(Object.entries(refs).map(([key, ref]) => [key, ref.current]));
    const envelopeParts = [r.back, r.pocket, r.flap];

    const ctx = gsap.context(() => {
      const envHeight = () => r.group.offsetHeight;
      // Distância que o convite sobe para sair inteiro do envelope.
      const rise = () => envHeight() * 0.98;
      // Recorte inicial da capa = tamanho do convite centralizado na tela.
      const startClip = () => {
        const w = r.group.offsetWidth * LETTER_WIDTH;
        const h = envHeight() * LETTER_HEIGHT;
        const x = Math.max(0, (window.innerWidth - w) / 2);
        const y = Math.max(0, (window.innerHeight - h) / 2);
        return `inset(${y}px ${x}px ${y}px ${x}px round 10px)`;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      tl.set(r.hero, { clipPath: startClip, autoAlpha: 0 }, 0)
        // 1. Dica some e o envelope "respira"
        .to(r.hint, { autoAlpha: 0, y: 12, duration: 0.06 }, 0.02)
        .fromTo(r.group, { scale: 0.94 }, { scale: 1, duration: 0.12, ease: 'power1.out' }, 0)
        // 2. O lacre quebra em duas metades
        .to(r.sealLeft, { xPercent: -45, yPercent: 60, rotate: -28, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0.06)
        .to(r.sealRight, { xPercent: 50, yPercent: 70, rotate: 34, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0.07)
        // 3. A aba abre (passa para trás do convite quando fica de lado, sem "pulo" visível)
        .to(r.flap, { rotateX: 180, duration: 0.2, ease: 'power1.inOut' }, 0.14)
        .set(r.flap, { zIndex: 1 }, 0.24)
        // 4. O convite sobe e o envelope desce: o convite termina no centro da tela
        .to(r.group, { y: rise, duration: 0.26, ease: 'power1.inOut' }, 0.34)
        .to(r.letter, { y: () => -rise(), duration: 0.26, ease: 'power1.inOut' }, 0.34)
        .set(r.letter, { zIndex: 6 }, 0.6)
        .to(envelopeParts, { y: () => rise() * 0.6, autoAlpha: 0, duration: 0.14, ease: 'power1.in' }, 0.58)
        .to(r.letter, { scale: 1.03, duration: 0.06, ease: 'power1.out' }, 0.6)
        // 5. O convite se expande e vira a capa
        .set(r.hero, { autoAlpha: 1 }, 0.66)
        .to(r.hero, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.2, ease: 'power2.inOut' }, 0.66)
        .to(r.letterContent, { autoAlpha: 0, duration: 0.05 }, 0.66)
        .fromTo(
          r.heroContent.children,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.025, ease: 'power2.out' },
          0.8,
        );
    }, sectionRef);

    return () => ctx.revert();
    // refs são estáveis; a animação só é montada uma vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticMode]);

  const dateText = formatLongDate(evento.data);

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className={`intro ${staticMode ? 'intro--static' : ''}`}
      style={{
        '--paper': envelope.papel,
        '--paper-inner': envelope.papelInterno,
        '--letter-w': LETTER_WIDTH,
        '--letter-h': LETTER_HEIGHT,
        '--letter-top': LETTER_TOP,
      }}
    >
      <div className="intro__stage">
        <div className="intro__backdrop" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="petal" style={{ '--i': i }} />
          ))}
        </div>

        {!staticMode && (
          <>
            <div className="envelope" ref={refs.group} aria-hidden="true">
              <div className="envelope__back" ref={refs.back} />
              <div className="envelope__flap" ref={refs.flap}>
                <div className="envelope__flap-face envelope__flap-face--out" />
                <div className="envelope__flap-face envelope__flap-face--in" />
              </div>
              <div className="letter" ref={refs.letter}>
                <div className="letter__content" ref={refs.letterContent}>
                  <span className="letter__mono">{monogram}</span>
                  <p className="letter__names">
                    {casal.pessoa1} <span className="amp">&amp;</span> {casal.pessoa2}
                  </p>
                  <p className="letter__text">{envelope.textoCartao}</p>
                  <p className="letter__date">{dateText}</p>
                </div>
              </div>
              <svg className="envelope__pocket" ref={refs.pocket} viewBox="0 0 140 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="pocket-side" x1="0" x2="1">
                    <stop offset="0" stopColor="#000" stopOpacity="0.07" />
                    <stop offset="1" stopColor="#000" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="pocket-bottom" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#000" stopOpacity="0.02" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 72,57 0,100" fill="var(--paper)" />
                <polygon points="0,0 72,57 0,100" fill="url(#pocket-side)" />
                <polygon points="140,0 68,57 140,100" fill="var(--paper)" />
                <polygon points="140,0 68,57 140,100" fill="url(#pocket-side)" transform="matrix(-1 0 0 1 140 0)" />
                <polygon points="0,100 70,46 140,100" fill="var(--paper)" />
                <polygon points="0,100 70,46 140,100" fill="url(#pocket-bottom)" />
                <polyline points="0,100 70,46 140,100" fill="none" stroke="#000" strokeOpacity="0.08" strokeWidth="0.4" />
              </svg>
              <WaxSeal color={envelope.lacre} monogram={monogram} leftRef={refs.sealLeft} rightRef={refs.sealRight} />
            </div>

            <p className="intro__hint" ref={refs.hint}>
              {envelope.dica}
              <span className="intro__hint-icon" aria-hidden="true" />
            </p>
          </>
        )}

        <div className="intro__hero" ref={refs.hero}>
          <div className="intro__hero-content container" ref={refs.heroContent}>
            <p className="intro__eyebrow">{textos.saudacao}</p>
            <h1 className="intro__names">
              <span>{casal.pessoa1}</span>
              <span className="intro__amp">&amp;</span>
              <span>{casal.pessoa2}</span>
            </h1>
            <p className="intro__date">
              <span>{dateText}</span>
              <span className="intro__dot" aria-hidden="true" />
              <span>{evento.cidade}</span>
            </p>
            <Countdown target={evento.data} />
          </div>
        </div>
      </div>
    </section>
  );
}
