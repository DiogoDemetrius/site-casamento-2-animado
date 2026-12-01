import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';

export default function Story({ items }) {
  if (!items.length) return null;
  return (
    <section id="historia" className="section">
      <div className="container">
        <SectionHeading eyebrow="Um pouco de nós" title="Nossa história" />
        <ol className="story">
          {items.map((item, index) => (
            <Reveal as="li" key={item.titulo} className="story__item">
              {item.foto && (
                <figure className="story__photo">
                  <img src={item.foto} alt={item.titulo} loading="lazy" decoding="async" />
                </figure>
              )}
              <div className="story__text">
                <span className="story__index">{String(index + 1).padStart(2, '0')}</span>
                <p className="story__date">{item.data}</p>
                <h3 className="story__title">{item.titulo}</h3>
                <p>{item.texto}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
