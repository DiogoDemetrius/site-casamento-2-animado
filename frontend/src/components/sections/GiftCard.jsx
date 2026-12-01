import { formatMoney } from '../../utils/format.js';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';

export default function GiftCard({ gift, onSelect, delay }) {
  return (
    <Reveal as="article" className="gift" delay={delay}>
      <span className="gift__icon">
        <Icon name={gift.icon} size={30} />
      </span>
      <h3 className="gift__title">{gift.title}</h3>
      {gift.description && <p className="gift__text">{gift.description}</p>}
      <p className="gift__price">{formatMoney(gift.price)}</p>
      <button type="button" className="btn btn--outline btn--block" onClick={() => onSelect({ giftId: gift.id, title: gift.title })}>
        Presentear
      </button>
    </Reveal>
  );
}
