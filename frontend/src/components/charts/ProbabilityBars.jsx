export default function ProbabilityBars({ probabilities, title }) {
  const labels = Object.keys(probabilities || {}).sort();
  return (
    <div className="bars">
      {title ? <h3>{title}</h3> : null}
      {labels.map((label) => {
        const value = probabilities[label] || 0;
        return (
          <div className="bar-row" key={label}>
            <span className="bar-label">|{label}&gt;</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${Math.round(value * 100)}%` }}
              />
            </div>
            <span className="bar-value">{(value * 100).toFixed(1)}%</span>
          </div>
        );
      })}
    </div>
  );
}
