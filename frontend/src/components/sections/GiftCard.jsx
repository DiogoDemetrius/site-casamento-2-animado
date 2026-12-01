import { useTilt } from '../../hooks/useTilt.js';
import { formatMoney } from '../../utils/format.js';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';

export default function GiftCard({ gift, onSelect, delay }) {
  const tilt = useTilt();
  return (
    <Reveal as="article" className="gift" delay={delay}>
      <div className="gift__inner" ref={tilt}>
        <div className="gift__arch">
          <span className="gift__icon">
            <Icon name={gift.icon} size={34} strokeWidth={1.1} />
          </span>
        </div>
        <div className="gift__body">
          <h3 className="gift__title">{gift.title}</h3>
          {gift.description && <p className="gift__text">{gift.description}</p>}
          <p className="gift__price">{formatMoney(gift.price)}</p>
          <button type="button" className="gift__button" onClick={() => onSelect({ giftId: gift.id, title: gift.title })}>
            Presentear <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
    </Reveal>
  );
}
