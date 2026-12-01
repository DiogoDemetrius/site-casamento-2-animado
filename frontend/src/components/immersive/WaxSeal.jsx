// Lacre de cera em SVG. Desenhado duas vezes (metades esquerda e direita) para "quebrar" no scroll.
// Borda irregular da cera: círculo com pequenas ondulações (determinístico, sem aleatório).
const EDGE = (() => {
  const points = [];
  const steps = 36;
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    const radius = 45 + Math.sin(i * 2.7) * 2.2 + Math.cos(i * 1.3) * 1.6;
    points.push([50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(points[steps - 1], points[0]).map((n) => n.toFixed(2)).join(' ')}`;
  points.forEach((point, i) => {
    const next = points[(i + 1) % steps];
    d += ` Q${point.map((n) => n.toFixed(2)).join(' ')} ${mid(point, next).map((n) => n.toFixed(2)).join(' ')}`;
  });
  return `${d}Z`;
})();

function SealArt({ color, monogram, id }) {
  return (
    <svg viewBox="0 0 100 100" className="seal__art" aria-hidden="true">
      <defs>
        <radialGradient id={`wax-${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id={`wax-base-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0.7" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <path d={EDGE} fill={`url(#wax-base-${id})`} />
      <path d={EDGE} fill={`url(#wax-${id})`} opacity="0.9" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="2.4" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="1" transform="translate(-0.8 -0.8)" />
      <text x="50" y="58" textAnchor="middle" className="seal__mono" fill="#000" fillOpacity="0.32">
        {monogram}
      </text>
      <text x="49.3" y="57.3" textAnchor="middle" className="seal__mono" fill="#fff" fillOpacity="0.28">
        {monogram}
      </text>
    </svg>
  );
}

export default function WaxSeal({ color, monogram, leftRef, rightRef }) {
  return (
    <div className="seal">
      <div className="seal__half seal__half--left" ref={leftRef}>
        <SealArt color={color} monogram={monogram} id="l" />
      </div>
      <div className="seal__half seal__half--right" ref={rightRef}>
        <SealArt color={color} monogram={monogram} id="r" />
      </div>
    </div>
  );
}
