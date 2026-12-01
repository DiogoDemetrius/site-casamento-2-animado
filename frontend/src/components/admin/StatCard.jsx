export default function StatCard({ label, value, hint, highlight = false }) {
  return (
    <div className={`stat ${highlight ? 'stat--highlight' : ''}`}>
      <p className="stat__label">{label}</p>
      <p className="stat__value">{value}</p>
      {hint && <p className="stat__hint">{hint}</p>}
    </div>
  );
}
