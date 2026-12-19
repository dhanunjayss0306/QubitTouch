import { useState } from "react";
import { api } from "../../services/api.js";
import { GLOSSARY, PAGE_GUIDES, lookupGlossary } from "../../data/glossary.js";
import ConceptAnim from "./ConceptAnim.jsx";

/* Minimal geometric animated qubit companion ("Q") — zero AI sparkle slop. */
function QubitCharacter({ mood = "idle" }) {
  return (
    <svg
      className={`q-char mood-${mood}`}
      width="68"
      height="68"
      viewBox="0 0 80 80"
      aria-hidden="true"
    >
      {/* Orbital ring */}
      <ellipse
        cx="40"
        cy="42"
        rx="34"
        ry="12"
        fill="none"
        stroke="#d1671f"
        strokeWidth="1.6"
        transform="rotate(-18 40 42)"
        className="q-orbit"
      />
      {/* Body shell */}
      <circle cx="40" cy="40" r="22" fill="#171413" stroke="#ebeae9" strokeWidth="2" />
      {/* Eyes */}
      <g className="q-eyes">
        {mood === "happy" ? (
          <>
            <path d="M29 38 Q33 34 37 38" fill="none" stroke="#ebeae9" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M43 38 Q47 34 51 38" fill="none" stroke="#ebeae9" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="33" cy="37" r="2.7" fill="#ebeae9" />
            <circle cx="47" cy="37" r="2.7" fill="#ebeae9" />
          </>
        )}
      </g>
      {/* Mouth */}
      {mood === "thinking" ? (
        <line x1="36" y1="47" x2="45" y2="46" stroke="#d1671f" strokeWidth="2.2" strokeLinecap="round" />
      ) : mood === "hint" ? (
        <circle cx="40" cy="47" r="2.5" fill="none" stroke="#d1671f" strokeWidth="2" />
      ) : (
        <path d="M34 46 Q40 51 46 46" fill="none" stroke="#d1671f" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* Top node */}
      <circle cx="40" cy="12" r="3" fill="#d1671f" />
      <line x1="40" y1="15" x2="40" y2="18" stroke="#959190" strokeWidth="1.8" />
    </svg>
  );
}

/* Learn Mode interactive panel: character walkthrough + word-by-word glossary
   + animated mini-demo + inline Ask Q (works offline even if backend is down). */
export default function QubitGuide({ page, onSwitchPlay }) {
  const guide = PAGE_GUIDES[page];
  const [stepIdx, setStepIdx] = useState(0);
  const [activeTerm, setActiveTerm] = useState(guide?.terms?.[0] || "qubit");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!guide) return null;

  const step = guide.steps[stepIdx] || guide.steps[0];
  const termData = GLOSSARY[activeTerm] || GLOSSARY.qubit;

  const ask = async () => {
    const q = question.trim();
    if (!q) return;
    setBusy(true);
    setAnswer(null);
    // Try local plain-English glossary first for instant offline clarity
    const localMatch = lookupGlossary(q);
    try {
      const isGate = /^[HXYZST]$|^(RX|RY|RZ|CNOT|CZ|SWAP)$/i.test(q);
      const body = await api.tutor(isGate ? q.toUpperCase() : null, isGate ? null : q);
      setAnswer({
        title: localMatch?.term || "Answer",
        text: body.explanation,
        analogy: localMatch?.analogy || null,
      });
    } catch {
      if (localMatch) {
        setAnswer({
          title: localMatch.term,
          text: localMatch.simple,
          analogy: localMatch.analogy,
        });
      } else {
        setAnswer({
          title: "Offline glossary",
          text: "Try tapping a word pill above, or ask about qubit, superposition, entanglement, H, CNOT, noise, shots, Bloch, Grover, or oracle.",
          analogy: null,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="guide-shell" aria-label={`Learn mode guide for ${guide.name}`}>
      <div className="guide-top">
        <div className="guide-char-row">
          <QubitCharacter mood={step.mood} />
          <div style={{ minWidth: 0 }}>
            <div className="guide-eyebrow">
              <span>LEARN MODE · {guide.name.toUpperCase()}</span>
            </div>
            <h3 className="guide-step-title">{step.title}</h3>
            <p className="guide-step-text">{step.text}</p>
            <div className="guide-step-nav">
              <button
                type="button"
                className="guide-mini-btn"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              >
                Prev
              </button>
              <div className="guide-dots" aria-label="Walkthrough progress">
                {guide.steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={i === stepIdx ? "guide-dot active" : "guide-dot"}
                    onClick={() => setStepIdx(i)}
                    aria-label={`Step ${i + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="guide-mini-btn"
                disabled={stepIdx === guide.steps.length - 1}
                onClick={() => setStepIdx((i) => Math.min(guide.steps.length - 1, i + 1))}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <ConceptAnim type={guide.concept} />
      </div>

      {/* Plain-English Word Explainer Strip */}
      <div className="guide-glossary">
        <div className="guide-glossary-head">
          <span className="muted" style={{ fontSize: "0.74rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Tap any word on this page to explain it
          </span>
          {onSwitchPlay ? (
            <button type="button" className="ghost" style={{ padding: "3px 8px", fontSize: "0.74rem" }} onClick={onSwitchPlay}>
              Switch to Play mode →
            </button>
          ) : null}
        </div>
        <div className="guide-term-row">
          {guide.terms.map((key) => (
            <button
              key={key}
              type="button"
              className={activeTerm === key ? "guide-term active" : "guide-term"}
              onClick={() => { setActiveTerm(key); setAnswer(null); }}
            >
              {GLOSSARY[key]?.term || key}
            </button>
          ))}
        </div>

        <div className="guide-explain-card">
          <div>
            <strong style={{ color: "var(--text-primary)", fontSize: "0.9rem" }}>
              {answer ? answer.title : termData.term}
            </strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              {answer ? answer.text : termData.simple}
            </p>
            {(answer ? answer.analogy : termData.analogy) ? (
              <p style={{ margin: "5px 0 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                <span style={{ color: "var(--accent)", fontWeight: 600 }}>Everyday picture: </span>
                {answer ? answer.analogy : termData.analogy}
              </p>
            ) : null}
          </div>
          <div className="guide-ask-row">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()}
              placeholder="Ask about any word here..."
              disabled={busy}
            />
            <button type="button" className="primary" onClick={ask} disabled={busy}>
              {busy ? "..." : "Ask"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
