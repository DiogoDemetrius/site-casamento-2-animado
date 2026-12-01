import CakeStory from '../components/immersive/CakeStory.jsx';
import EnvelopeIntro from '../components/immersive/EnvelopeIntro.jsx';
import Marquee from '../components/immersive/Marquee.jsx';
import SmoothScroll from '../components/immersive/SmoothScroll.jsx';
import { formatLongDate } from '../utils/format.js';
import Footer from '../components/layout/Footer.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import Gallery from '../components/sections/Gallery.jsx';
import Gifts from '../components/sections/Gifts.jsx';
import Info from '../components/sections/Info.jsx';
import Messages from '../components/sections/Messages.jsx';
import Story from '../components/sections/Story.jsx';
import Rsvp from '../components/sections/Rsvp.jsx';
import Venues from '../components/sections/Venues.jsx';
import { useSiteConfig } from '../context/SiteConfigContext.jsx';

export function getMonogram(casal) {
  return casal.monograma ?? `${casal.pessoa1[0]}&${casal.pessoa2[0]}`;
}

export default function PublicSite() {
  const { config } = useSiteConfig();
  const monogram = getMonogram(config.casal);

  // O menu só mostra seções que têm conteúdo na configuração.
  const links = [
    config.historia.length && { href: '#historia', label: 'Nossa história' },
    (config.locais.length || config.cronograma.length) && { href: '#cerimonia', label: 'Cerimônia' },
    config.rsvp.ativo && { href: '#presenca', label: 'Confirmar presença' },
    { href: '#presentes', label: 'Presentes' },
    config.informacoes.length && { href: '#informacoes', label: 'Informações' },
    config.recados.ativo && { href: '#recados', label: 'Recados' },
    { href: '#galeria', label: 'Galeria' },
  ].filter(Boolean);

  return (
    <>
      <SmoothScroll />
      <Navbar monogram={monogram} links={links} hideDuringId="inicio" />
      <main>
        <EnvelopeIntro config={config} monogram={monogram} />
        {config.imersivo.bolo.ativo ? (
          <CakeStory items={config.historia} settings={config.imersivo.bolo} theme={config.tema} />
        ) : (
          <Story items={config.historia} />
        )}
        <Marquee items={[`${config.casal.pessoa1} & ${config.casal.pessoa2}`, formatLongDate(config.evento.data), config.evento.cidade]} />
        <Venues venues={config.locais} dressCode={config.traje} schedule={config.cronograma} />
        <Rsvp settings={config.rsvp} />
        <Gifts settings={config.presentes} />
        <Info items={config.informacoes} />
        <Messages settings={config.recados} />
        <Gallery settings={config.galeria} />
        <Marquee items={['Com amor', `${config.casal.pessoa1} & ${config.casal.pessoa2}`, 'Até lá']} tone="dark" direction={-1} />
      </main>
      <Footer config={config} monogram={monogram} />
    </>
  );
}
