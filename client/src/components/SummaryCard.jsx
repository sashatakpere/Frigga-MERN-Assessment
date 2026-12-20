function SummaryCard({ label, value, note, icon, tone, percentage }) {
  return (
    <article className="summary-card">
      <div className="summary-top">
        <span className={`summary-icon summary-icon--${tone}`}>{icon}</span>
        <span className="summary-note">{note}</span>
      </div>
      <p className="summary-label">{label}</p>
      <div className="summary-bottom">
        <strong className="summary-value">{value}</strong>
        {percentage !== undefined && (
          <div className="summary-meter" aria-label={`${percentage}% of tasks`}>
            <span style={{ width: `${percentage}%` }} />
          </div>
        )}
      </div>
    </article>
  );
}

export default SummaryCard;
