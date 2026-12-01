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

// Luzes desfocadas do fundo: [x, y, tamanho, atraso]
const BOKEH = [
  ['8%', '18%', '140px', '0s'],
  ['72%', '10%', '90px', '-6s'],
  ['82%', '62%', '170px', '-3s'],
  ['14%', '70%', '110px', '-9s'],
  ['48%', '84%', '80px', '-12s'],
];

/** Raminho de folhas em traço fino (decora a capa acima e abaixo dos nomes). */
function Sprig({ bottom = false }) {
  return (
    <svg className={`intro__sprig ${bottom ? 'intro__sprig--bottom' : ''}`} viewBox="0 0 220 40" aria-hidden="true">
      <path d="M10 26 C60 26 90 18 110 10 C130 18 160 26 210 26" />
      <path d="M110 10 C108 4 112 0 116 2 C116 7 113 9 110 10Z" />
      {[40, 64, 88].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${24 - i * 3} c-6 -8 2 -14 8 -12 c0 7 -4 11 -8 12z`} />
          <path d={`M${220 - x} ${24 - i * 3} c6 -8 -2 -14 -8 -12 c0 7 4 11 8 12z`} />
        </g>
      ))}
      <circle cx="110" cy="30" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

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
    stage: useRef(null),
    hint: useRef(null),
    group: useRef(null),
    back: useRef(null),
    pocket: useRef(null),
    flap: useRef(null),
    sealLeft: useRef(null),
    sealRight: useRef(null),
    letter: useRef(null),
    shine: useRef(null),
    flapShadow: useRef(null),
    letterContent: useRef(null),
    pocketGrain: useRef(null),
    hero: useRef(null),
    heroFrame: useRef(null),
    heroContent: useRef(null),
  };
  const [staticMode] = useState(prefersReducedMotion);

  useLayoutEffect(() => {
    if (staticMode) return undefined;
    const r = Object.fromEntries(Object.entries(refs).map(([key, ref]) => [key, ref.current]));
    const envelopeParts = [r.back, r.pocket, r.pocketGrain, r.flap, r.flapShadow];

    const ctx = gsap.context(() => {
      const envHeight = () => r.group.offsetHeight;
      // Distância que o convite sobe para sair inteiro do envelope.
      const rise = () => envHeight() * 0.98;
      /*
       * Expansão do convite até virar a capa.
       * Não animamos a string do clip-path (o navegador abrevia "inset(a b a b)" e a interpolação
       * se perde). Em vez disso, um valor de 0 a 1 é animado e, a cada quadro, o recorte da capa é
       * calculado a partir da posição REAL do convite na tela: a capa sempre nasce exatamente
       * em cima dele, em qualquer tamanho de tela.
       */
      const reveal = { t: 0 };
      const applyReveal = () => {
        const stage = r.stage.getBoundingClientRect();
        const card = r.letter.getBoundingClientRect();
        const k = 1 - reveal.t;
        const top = Math.max(0, card.top - stage.top) * k;
        const left = Math.max(0, card.left - stage.left) * k;
        const right = Math.max(0, stage.right - card.right) * k;
        const bottom = Math.max(0, stage.bottom - card.bottom) * k;
        r.hero.style.clipPath = `inset(${top.toFixed(2)}px ${right.toFixed(2)}px ${bottom.toFixed(2)}px ${left.toFixed(2)}px round ${(4 * k).toFixed(2)}px)`;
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

      // Estados iniciais como .set no tempo 0 (e não fromTo): continuam corretos depois de um
      // refresh do ScrollTrigger (redimensionar a tela, girar o celular).
      tl.set(r.hero, { autoAlpha: 0 }, 0)
        .set(r.heroFrame, { autoAlpha: 0 }, 0)
        .set(r.heroContent.children, { autoAlpha: 0, y: 24 }, 0)
        .set(r.letterContent, { autoAlpha: 0 }, 0)
        // 1. Dica some e o envelope "respira"
        .to(r.hint, { autoAlpha: 0, y: 12, duration: 0.06 }, 0.02)
        .fromTo(r.group, { scale: 0.94 }, { scale: 1, duration: 0.12, ease: 'power1.out' }, 0)
        // 2. O lacre racha e as metades caem
        .to(r.sealLeft, { xPercent: -40, yPercent: 70, rotate: -24, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0.06)
        .to(r.sealRight, { xPercent: 45, yPercent: 80, rotate: 30, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0.07)
        // 3. A aba abre; quando fica de lado (invisível), passa para trás do convite
        .to(r.flapShadow, { autoAlpha: 0, duration: 0.06 }, 0.14)
        .to(r.flap, { rotateX: 180, duration: 0.2, ease: 'power2.inOut' }, 0.14)
        .set(r.flap, { zIndex: 1 }, 0.24)
        // 4. O convite sobe e o envelope desce: o convite termina no centro da tela.
        //    O texto do convite aparece enquanto ele sai do envelope.
        .to(r.group, { y: rise, duration: 0.26, ease: 'power2.inOut' }, 0.34)
        .to(r.letter, { y: () => -rise(), duration: 0.26, ease: 'power2.inOut' }, 0.34)
        .to(r.letterContent, { autoAlpha: 1, duration: 0.1 }, 0.46)
        .fromTo(r.shine, { xPercent: 0 }, { xPercent: 420, duration: 0.16, ease: 'power1.inOut' }, 0.44)
        .set(r.letter, { zIndex: 6 }, 0.6)
        // o envelope sai por baixo da tela (sem transparência, que deixava o papel acinzentado)
        .to(envelopeParts, { y: () => rise() + window.innerHeight, duration: 0.1, ease: 'power2.in' }, 0.56)
        .set(envelopeParts, { autoAlpha: 0 }, 0.66)
        // 5. Pausa curta com o convite inteiro na tela. Depois o texto pequeno dá lugar ao
        //    texto grande da capa enquanto o papel se expande até cobrir a tela.
        .to(r.letterContent, { autoAlpha: 0, duration: 0.025 }, 0.67)
        .set(r.hero, { autoAlpha: 1 }, 0.68)
        .to(reveal, { t: 1, duration: 0.18, ease: 'power3.inOut', onStart: applyReveal, onUpdate: applyReveal, onReverseComplete: applyReveal }, 0.68)
        .to(r.heroContent.children, { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.025, ease: 'power2.out' }, 0.68)
        .to(r.heroFrame, { autoAlpha: 1, duration: 0.08 }, 0.84);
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
      <div className="intro__stage" ref={refs.stage}>
        <div className="intro__backdrop" aria-hidden="true">
          {BOKEH.map(([x, y, size, delay]) => (
            <span key={`${x}-${y}`} className="bokeh" style={{ '--x': x, '--y': y, '--s': size, '--d': delay }} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="petal" style={{ '--i': i }} />
          ))}
        </div>

        {!staticMode && (
          <>
            <div className="envelope" ref={refs.group} aria-hidden="true">
              <div className="envelope__back" ref={refs.back} />
              <div className="envelope__flap-shadow" ref={refs.flapShadow} />
              <div className="envelope__flap" ref={refs.flap}>
                <div className="envelope__flap-face envelope__flap-face--out" />
                <div className="envelope__flap-face envelope__flap-face--in" />
              </div>
              <div className="letter" ref={refs.letter}>
                <span className="letter__shine" ref={refs.shine} />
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
              <div className="envelope__pocket-grain" ref={refs.pocketGrain} />
              <WaxSeal color={envelope.lacre} monogram={monogram} leftRef={refs.sealLeft} rightRef={refs.sealRight} />
            </div>

            <p className="intro__hint" ref={refs.hint}>
              {envelope.dica}
              <span className="intro__hint-icon" aria-hidden="true" />
            </p>
          </>
        )}

        <div className="intro__hero" ref={refs.hero}>
          <div className="intro__hero-frame" ref={refs.heroFrame} aria-hidden="true" />
          <div className="intro__hero-content container" ref={refs.heroContent}>
            <Sprig />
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
            <Sprig bottom />
          </div>
        </div>
      </div>
    </section>
  );
}
