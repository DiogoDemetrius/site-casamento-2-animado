import { useCountdown } from '../../hooks/useCountdown.js';

const UNITS = [
  ['days', 'dias'],
  ['hours', 'horas'],
  ['minutes', 'min'],
  ['seconds', 'seg'],
];

export default function Countdown({ target }) {
  const time = useCountdown(target);
  if (time.done) return <p className="countdown__done">Chegou o grande dia</p>;
  return (
    <div className="countdown" role="timer" aria-label="Contagem regressiva para o casamento">
      {UNITS.map(([key, label]) => (
        <div key={key} className="countdown__unit">
          <span className="countdown__value">{String(time[key]).padStart(2, '0')}</span>
          <span className="countdown__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
