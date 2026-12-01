import Reveal from '../ui/Reveal.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { formatDateOnly } from '../../utils/format.js';

export default function Gallery({ settings }) {
  const released = !settings.liberadaEm || new Date() >= new Date(`${settings.liberadaEm}T00:00:00-03:00`);
  const photos = released ? settings.fotos : [];

  return (
    <section id="galeria" className="section">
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
          <Reveal className="gallery__empty">
            <p>
              {settings.liberadaEm
                ? `As fotos do grande dia aparecem aqui a partir de ${formatDateOnly(settings.liberadaEm)}.`
                : 'As fotos aparecem aqui em breve.'}
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
