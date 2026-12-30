import { useState } from "react";
import { api } from "../api.js";
import { Card } from "../ui.jsx";

const EXAMPLES = ["What does the weather column mean?", "Which hour had peak demand in 2012?",
                  "What are the limitations of the model?"];

export default function Assistant() {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);

  async function send(text) {
    if (text.trim().length < 3 || busy) return;
    setBusy(true);
    setQuestion("");
    let reply;
    try {
      reply = await api("/api/ask", { question: text });
    } catch (e) {
      reply = { answer: e.message, sources: [] };
    }
    setChat((old) => [...old, { question: text, ...reply }]);
    setBusy(false);
  }

  return (
    <Card title="AI Knowledge Assistant">
      <p>{EXAMPLES.map((x) => <button key={x} onClick={() => send(x)}>{x}</button>)}</p>
      {chat.map((item, i) => (
        <div key={i} className="message">
          <p><b>You:</b> {item.question}</p>
          <p className="answer">{item.answer.replaceAll('**', '')}</p>
          {item.sources.map((s, n) => (
            <details key={n}><summary>[{n + 1}] {s.source}</summary><p>{s.snippet}</p></details>
          ))}
        </div>
      ))}
      {busy && <p className="muted">Searching documents…</p>}
      <form onSubmit={(e) => { e.preventDefault(); send(question); }} className="ask">
        <input value={question} onChange={(e) => setQuestion(e.target.value)}
               placeholder="Ask about bike demand" maxLength={400} />
        <button type="submit" disabled={busy}>Ask</button>
      </form>
    </Card>
  );
}
