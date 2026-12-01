import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { formatDateOnly } from '../../utils/format.js';

// Molduras de "polaroid" mostradas enquanto as fotos do evento não são liberadas.
const PLACEHOLDERS = [
  { rotate: -6, label: 'a cerimônia' },
  { rotate: 3, label: 'o primeiro brinde' },
  { rotate: -2, label: 'a pista de dança' },
];

export default function Gallery({ settings }) {
  const released = !settings.liberadaEm || new Date() >= new Date(`${settings.liberadaEm}T00:00:00-03:00`);
  const photos = released ? settings.fotos : [];

  return (
    <section id="galeria" className="section gallery-section">
      <div className="container">
        <SectionHeading eyebrow="Momentos" title="Galeria" text={settings.texto} />
        {photos.length > 0 ? (
          <div className="gallery">
            {photos.map((photo, index) => (
              <Reveal as="figure" key={photo.src} className="gallery__item" delay={(index % 4) * 60}>
                <img src={photo.src} alt={photo.legenda || 'Foto do casamento'} loading="lazy" decoding="async" />
                {photo.legenda && <figcaption>{photo.legenda}</figcaption>}
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="polaroids">
            {PLACEHOLDERS.map((item, i) => (
              <Reveal key={item.label} className="polaroid" delay={i * 120} style={{ '--r': `${item.rotate}deg` }}>
                <span className="polaroid__photo" />
                <span className="polaroid__label">{item.label}</span>
              </Reveal>
            ))}
            <Reveal as="p" className="polaroids__note">
              {settings.liberadaEm
                ? `As fotos do grande dia aparecem aqui a partir de ${formatDateOnly(settings.liberadaEm)}.`
                : 'As fotos aparecem aqui em breve.'}
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
