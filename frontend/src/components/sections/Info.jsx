import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

export default function Info({ items }) {
  if (!items.length) return null;
  return (
    <section id="informacoes" className="section">
      <div className="container">
        <SectionHeading eyebrow="Para os convidados" title="Informações úteis" />
        <div className="info" data-lenis-prevent-touch>
          {items.map((item, index) => (
            <Reveal key={item.titulo} className="info__item" delay={index * 80}>
              <span className="info__icon">
                <Icon name={item.icone} size={28} />
              </span>
              <h3 className="info__title">{item.titulo}</h3>
              <p>{item.texto}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
