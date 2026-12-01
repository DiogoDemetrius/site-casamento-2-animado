import { useEffect, useState } from 'react';
import Icon from '../ui/Icon.jsx';

/** Menu fixo: transparente sobre a capa e sólido ao rolar. No celular, abre em tela cheia. */
/**
 * `hideDuringId`: id de uma seção (ex.: a abertura com envelope). Enquanto ela ocupa a tela,
 * o menu fica escondido para não competir com a animação; depois, aparece sempre sólido.
 */
export default function Navbar({ monogram, links, hideDuringId }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(Boolean(hideDuringId));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const intro = hideDuringId ? document.getElementById(hideDuringId) : null;
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (intro) {
        const introEnd = intro.offsetTop + intro.offsetHeight - window.innerHeight;
        setHidden(window.scrollY < introEnd - 4);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [hideDuringId]);

  // Com o menu aberto: trava a rolagem da página, fecha com Esc e ao virar para tela grande.
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    <header className={`navbar ${scrolled || open || hideDuringId ? 'navbar--solid' : ''} ${open ? 'navbar--open' : ''} ${hidden && !open ? 'navbar--hidden' : ''}`}>
      <div className="navbar__inner container">
        <a href="#inicio" className="navbar__brand" onClick={() => setOpen(false)}>
          {monogram}
        </a>
        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-controls="menu-principal"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav data-lenis-prevent id="menu-principal" className={`navbar__links ${open ? 'is-open' : ''}`} aria-label="Seções do site">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
