import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <Reveal className={`section-heading ${light ? 'section-heading--light' : ''}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <h2 className="section-heading__title">{title}</h2>
      <span className="section-heading__rule" aria-hidden="true" />
      {text && <p className="section-heading__text">{text}</p>}
    </Reveal>
  );
}
