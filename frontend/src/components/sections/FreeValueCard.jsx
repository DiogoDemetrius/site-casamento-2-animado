import { useState } from 'react';
import { formatMoney, parseMoneyInput } from '../../utils/format.js';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';

export default function FreeValueCard({ limits, onSelect, delay }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const amount = parseMoneyInput(value);
    if (!Number.isFinite(amount) || amount < limits.minimo || amount > limits.maximo) {
      setError(`Digite um valor entre ${formatMoney(limits.minimo)} e ${formatMoney(limits.maximo)}`);
      return;
    }
    setError('');
    onSelect({ amount, title: 'Valor livre' });
  }

  return (
    <Reveal as="form" className="gift gift--free" delay={delay} onSubmit={handleSubmit}>
      <span className="gift__icon gift__icon--free">
        <Icon name="heart" size={30} strokeWidth={1.1} />
      </span>
      <h3 className="gift__title">Valor livre</h3>
      <p className="gift__text">Você escolhe quanto quer enviar.</p>
      <label className="gift__input">
        <span>R$</span>
        <input
          inputMode="decimal"
          placeholder="150,00"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Valor em reais"
          aria-invalid={Boolean(error)}
        />
      </label>
      {error && <span className="field__error">{error}</span>}
      <button type="submit" className="btn btn--accent btn--block">
        Gerar Pix
      </button>
    </Reveal>
  );
}
