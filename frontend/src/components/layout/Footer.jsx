import { Link } from 'react-router-dom';
import { formatLongDate } from '../../utils/format.js';
import Sprig from '../ui/Sprig.jsx';

export default function Footer({ config, monogram }) {
  const { casal, evento, textos, contato } = config;
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="footer__monogram">{monogram}</span>
        <p className="footer__names">
          <span>{casal.pessoa1}</span>
          <span className="amp">&amp;</span>
          <span>{casal.pessoa2}</span>
        </p>
        <Sprig className="footer__sprig" />
        <p className="footer__date">
          {formatLongDate(evento.data)} · {evento.cidade}
        </p>
        {textos.rodape && <p className="footer__text">{textos.rodape}</p>}
        {contato && (
          <p className="footer__text">
            Dúvidas? Fale com {contato.nome}: {contato.whatsapp}
          </p>
        )}
        <Link to="/painel" className="footer__admin">
          Área do casal
        </Link>
      </div>
    </footer>
  );
}
