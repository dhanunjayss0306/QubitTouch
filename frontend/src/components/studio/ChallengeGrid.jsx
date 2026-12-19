export default function ChallengeGrid({ challenges, result, onCheck }) {
  return (
    <section className="card">
      <h2>Challenges</h2>
      <div className="challenge-grid">
        {challenges.map((challenge) => (
          <div className="challenge" key={challenge.id}>
            <strong>{challenge.title}</strong>
            <p>{challenge.goal}</p>
            <button onClick={() => onCheck(challenge)}>
              Check my circuit
            </button>
            {result?.challenge_id === challenge.id ? (
              <p className={result.passed ? "pass" : "fail"}>
                {result.passed
                  ? "Passed. Circuit matches the target."
                  : `Not yet. Hint: ${result.hint}`}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
