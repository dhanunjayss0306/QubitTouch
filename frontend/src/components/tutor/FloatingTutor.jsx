import { useEffect, useRef, useState } from "react";
import { api } from "../../services/api.js";
import { IconClose, IconMessage } from "../ui/Icons.jsx";

const QUICK_PROMPTS = ["superposition", "entanglement", "bloch", "grover", "CNOT"];

/* Compact corner offline reference drawer (no AI sparkle icon, minimal footprint). */
export default function FloatingTutor({ externalMessage }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Ask about any gate (H, CNOT, RZ) or topic (superposition, entanglement, Grover). Uses offline curated explanations.",
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (externalMessage?.id) {
      setMessages((prev) => [
        ...prev.slice(-14),
        { role: "bot", text: `${externalMessage.label}: ${externalMessage.text}` },
      ]);
    }
  }, [externalMessage]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async (raw) => {
    const query = (raw ?? input).trim();
    if (!query) return;
    setInput("");
    setMessages((prev) => [...prev.slice(-14), { role: "user", text: query }]);
    setBusy(true);
    try {
      const isGate = /^[HXYZST]$|^(RX|RY|RZ|CNOT|CZ|SWAP)$/i.test(query);
      const body = await api.tutor(isGate ? query.toUpperCase() : null, isGate ? null : query);
      setMessages((prev) => [...prev.slice(-14), { role: "bot", text: body.explanation }]);
    } catch {
      setMessages((prev) => [
        ...prev.slice(-14),
        {
          role: "bot",
          text: "The Qiskit API is unavailable. Try again when the backend is online.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {open ? (
        <aside className="tutor-drawer" aria-label="Gate reference">
          <div className="tutor-drawer-head">
            <div className="row center" style={{ marginBottom: 0, gap: 7 }}>
              <IconMessage width={15} height={15} style={{ color: "var(--accent)" }} />
              <strong style={{ fontSize: "0.86rem" }}>Reference</strong>
              <span className="tag" style={{ fontSize: "0.6rem" }}>OFFLINE</span>
            </div>
            <button
              className="ghost"
              style={{ padding: 5 }}
              onClick={() => setOpen(false)}
              aria-label="Close reference"
            >
              <IconClose width={15} height={15} />
            </button>
          </div>
          <div className="tutor-drawer-body">
            {messages.map((m, i) => (
              <div key={i} className={`tutor-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
            <div className="tutor-quick-chips">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  className="tutor-chip"
                  disabled={busy}
                  onClick={() => send(q)}
                >
                  {q}
                </button>
              ))}
            </div>
            <div ref={endRef} />
          </div>
          <div className="tutor-drawer-foot">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Gate or topic..."
              maxLength={1000}
              disabled={busy}
            />
            <button className="primary" onClick={() => send()} disabled={busy}>
              {busy ? "..." : "Ask"}
            </button>
          </div>
        </aside>
      ) : null}

      <button
        className="tutor-fab"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close quantum reference" : "Open quantum reference"}
      >
        <IconMessage width={14} height={14} />
        <span>{open ? "Close" : "Help"}</span>
      </button>
    </>
  );
}
