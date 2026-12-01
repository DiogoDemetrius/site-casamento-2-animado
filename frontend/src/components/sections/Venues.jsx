import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

export default function Venues({ venues, dressCode, schedule }) {
  if (!venues.length && !schedule.length) return null;
  return (
    <section id="cerimonia" className="section section--dark">
      <div className="container">
        <SectionHeading eyebrow="O grande dia" title="Cerimônia e festa" light />

        <div className="venues">
          {venues.map((venue, index) => (
            <Reveal key={venue.nome} className="venue" delay={index * 120}>
              <p className="venue__type">{venue.tipo}</p>
              <p className="venue__time">{venue.horario}</p>
              <h3 className="venue__name">{venue.nome}</h3>
              <p className="venue__address">
                <Icon name="pin" size={18} /> {venue.endereco}
              </p>
              {venue.observacoes && <p className="venue__notes">{venue.observacoes}</p>}
              {venue.mapaUrl && (
                <a className="btn btn--ghost-light btn--small" href={venue.mapaUrl} target="_blank" rel="noopener noreferrer">
                  Como chegar <Icon name="arrow" size={18} />
                </a>
              )}
            </Reveal>
          ))}
        </div>

        {dressCode && (
          <Reveal className="dress">
            <h3 className="dress__title">{dressCode.titulo}</h3>
            <p>{dressCode.texto}</p>
          </Reveal>
        )}

        {schedule.length > 0 && (
          <Reveal as="ol" className="timeline" aria-label="Programação do dia">
            {schedule.map((step) => (
              <li key={`${step.hora}-${step.descricao}`} className="timeline__item">
                <span className="timeline__time">{step.hora}</span>
                <span className="timeline__text">{step.descricao}</span>
              </li>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
