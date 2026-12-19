export default function TutorPanel({ text, question, setQuestion, onAsk }) {
  return (
    <div className="card">
      <h2>Offline quantum tutor</h2>
      <p>{text}</p>
      <div className="row">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAsk()}
          placeholder="Ask about entanglement, noise, Grover..."
        />
        <button onClick={onAsk}>Ask</button>
      </div>
      <p className="muted">
        Uses curated explanations and works offline. It does not send
        questions to an external AI service.
      </p>
    </div>
  );
}
