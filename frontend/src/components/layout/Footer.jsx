import { Link } from 'react-router-dom';
import { formatLongDate } from '../../utils/format.js';

export default function Footer({ config, monogram }) {
  const { casal, evento, textos, contato } = config;
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="footer__monogram">{monogram}</span>
        <p className="footer__names">
          {casal.pessoa1} <span className="amp">&amp;</span> {casal.pessoa2}
        </p>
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
