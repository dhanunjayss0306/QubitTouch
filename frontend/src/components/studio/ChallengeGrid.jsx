export default function ChallengeGrid({ challenges, result, onCheck, stars = {} }) {
  return (
    <section className="card">
      <h2>Challenges</h2>
      <div className="challenge-grid">
        {challenges.map((challenge) => (
          <div className="challenge" key={challenge.id}>
            <strong>{challenge.title}</strong>
            <p>{challenge.goal}</p>
            <p className="muted">Optimal {challenge.optimal_gates} gates · Best {"★".repeat(stars[challenge.id] || 0)}{"☆".repeat(3 - (stars[challenge.id] || 0))}</p>
            <button onClick={() => onCheck(challenge)}>
              Check my circuit
            </button>
            {result?.challenge_id === challenge.id ? (
              <p className={result.passed ? "pass" : "fail"}>
                {result.passed
                  ? `Passed with ${result.stars} star${result.stars === 1 ? "" : "s"} using ${result.gates_used} gates (optimal ${result.optimal_gates}).`
                  : `Not yet. Hint: ${result.hint}`}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
