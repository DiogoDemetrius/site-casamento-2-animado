import Reveal from './Reveal.jsx';
import Sprig from './Sprig.jsx';

/** Título de seção: as palavras sobem de uma máscara uma a uma e o raminho é "desenhado". */
export default function SectionHeading({ eyebrow, title, text, light = false, align = 'center' }) {
  const words = title.split(' ');
  return (
    <Reveal className={`section-heading section-heading--${align} ${light ? 'section-heading--light' : ''}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <h2 className="section-heading__title" aria-label={title}>
        {words.map((word, i) => (
          // espaço real entre as palavras: a quebra de linha fica natural, sem recuo
          <span key={`${word}-${i}`}>
            {i > 0 && ' '}
            <span className="word" aria-hidden="true">
              <span style={{ transitionDelay: `${120 + i * 70}ms` }}>{word}</span>
            </span>
          </span>
        ))}
      </h2>
      <Sprig className="section-heading__sprig" />
      {text && <p className="section-heading__text">{text}</p>}
    </Reveal>
  );
}
