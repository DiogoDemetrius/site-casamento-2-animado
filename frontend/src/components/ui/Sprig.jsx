/** Raminho de folhas em traço fino, desenhado como "caneta" quando entra na tela (ver CSS .sprig). */
export default function Sprig({ className = '', flip = false }) {
  return (
    <svg className={`sprig ${flip ? 'sprig--flip' : ''} ${className}`} viewBox="0 0 220 40" aria-hidden="true">
      <path d="M10 26 C60 26 90 18 110 10 C130 18 160 26 210 26" pathLength="1" />
      <path d="M110 10 C108 4 112 0 116 2 C116 7 113 9 110 10Z" pathLength="1" />
      {[40, 64, 88].map((x, i) => (
        <g key={x}>
          <path d={`M${x} ${24 - i * 3} c-6 -8 2 -14 8 -12 c0 7 -4 11 -8 12z`} pathLength="1" />
          <path d={`M${220 - x} ${24 - i * 3} c6 -8 -2 -14 -8 -12 c0 7 4 11 8 12z`} pathLength="1" />
        </g>
      ))}
      <circle cx="110" cy="30" r="2" />
    </svg>
  );
}
