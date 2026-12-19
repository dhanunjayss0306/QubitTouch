export default function TutorPanel({ text, question, setQuestion, onAsk }) {
  return (
    <div className="card">
      <h2>AI tutor</h2>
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
        Works offline with checked explanations. A Groq key can be added
        later through the backend environment.
      </p>
    </div>
  );
}
