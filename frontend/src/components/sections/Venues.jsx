import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap.js';
import { prefersReducedMotion } from '../../lib/capabilities.js';
import Icon from '../ui/Icon.jsx';
import LineArt from '../ui/LineArt.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

/** Programação do dia: a linha dourada "corre" com o scroll e acende cada horário ao passar. */
function Timeline({ steps }) {
  const ref = useRef(null);
  const lineRef = useRef(null);

  useLayoutEffect(() => {
    const items = ref.current.querySelectorAll('.agenda__item');
    if (prefersReducedMotion()) {
      items.forEach((item) => item.classList.add('is-on'));
      return undefined;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 55%', scrub: 0.5 } },
      );
      items.forEach((item) =>
        ScrollTrigger.create({
          trigger: item,
          start: 'top 62%',
          onEnter: () => item.classList.add('is-on'),
          onLeaveBack: () => item.classList.remove('is-on'),
        }),
      );
    }, ref);
    return () => ctx.revert();
  }, [steps.length]);

  return (
    <ol className="agenda" ref={ref} aria-label="Programação do dia">
      <span className="agenda__rail" aria-hidden="true">
        <span className="agenda__line" ref={lineRef} />
      </span>
      {steps.map((step) => (
        <li key={`${step.hora}-${step.descricao}`} className="agenda__item">
          <span className="agenda__dot" aria-hidden="true" />
          <span className="agenda__time">{step.hora}</span>
          <span className="agenda__text">{step.descricao}</span>
        </li>
      ))}
    </ol>
  );
}

const ARTS = ['church', 'toast', 'rings'];

export default function Venues({ venues, dressCode, schedule }) {
  if (!venues.length && !schedule.length) return null;
  return (
    <section id="cerimonia" className="section section--dark venues-section">
      <div className="container">
        <SectionHeading eyebrow="O grande dia" title="Cerimônia e festa" light />

        <div className="venues">
          {venues.map((venue, index) => (
            <Reveal key={venue.nome} className="venue" delay={index * 140}>
              <div className="venue__arch">
                <LineArt name={ARTS[index] ?? 'rings'} className="venue__art" />
              </div>
              <p className="venue__type">{venue.tipo}</p>
              <p className="venue__time">{venue.horario}</p>
              <h3 className="venue__name">{venue.nome}</h3>
              <p className="venue__address">
                <Icon name="pin" size={18} /> {venue.endereco}
              </p>
              {venue.observacoes && <p className="venue__notes">{venue.observacoes}</p>}
              {venue.mapaUrl && (
                <a className="venue__link" href={venue.mapaUrl} target="_blank" rel="noopener noreferrer">
                  Como chegar <Icon name="arrow" size={18} />
                </a>
              )}
            </Reveal>
          ))}
        </div>

        {dressCode && (
          <Reveal className="dress">
            <p className="dress__label">Traje</p>
            <h3 className="dress__title">{dressCode.titulo}</h3>
            <p className="dress__text">{dressCode.texto}</p>
          </Reveal>
        )}

        {schedule.length > 0 && (
          <div className="schedule">
            <Reveal as="h3" className="schedule__title">
              Programação do dia
            </Reveal>
            <Timeline steps={schedule} />
          </div>
        )}
      </div>
    </section>
  );
}
