export default function SummaryCard({ label, value, detail, accent }) {
  return (
    <article className={`summary-card summary-card--${accent}`}>
      <div className="summary-card__top">
        <span className="summary-card__label">{label}</span>
        <span className="summary-card__mark" aria-hidden="true" />
      </div>
      <strong className="summary-card__value">{value}</strong>
      <span className="summary-card__detail">{detail}</span>
    </article>
  );
}
