import { useState } from "react";
import { Link } from "react-router-dom";
import { mentorAnswer } from "../engine/mentor";
import type { MentorMessage } from "../model/types";
import { useStore } from "../state/ProgressContext";
import { Listen } from "../ui/Listen";
import { MentorMark } from "../visual/MentorArt";

export function MentorChat() {
  const { progress, stories, update } = useStore();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const value = text.trim();
    if (!value || busy) return;
    const child: MentorMessage = { id: `c-${Date.now()}`, role: "child", text: value, at: new Date().toISOString() };
    const history = [...progress.mentor, child];
    setText("");
    setBusy(true);
    update((p) => ({ ...p, mentor: [...p.mentor, child].slice(-200) }));
    const reply = await mentorAnswer(
      history.map((m) => ({ role: m.role, text: m.text })),
      [...stories, ...progress.custom],
      progress.parent.mentorEndpoint,
      progress.parent.mentorToken,
    );
    const mentor: MentorMessage = {
      id: `m-${Date.now()}`,
      role: "mentor",
      text: reply.text,
      at: new Date().toISOString(),
      scenarioId: reply.scenarioId,
    };
    update((p) => ({ ...p, mentor: [...p.mentor, mentor].slice(-200) }));
    setBusy(false);
  };
  return (
    <div>
      <div className="mentor-line">
        <MentorMark id="chiron" />
        <div>
          <h1>Наставник</h1>
          <p className="muted">Я помощник в академии, не вместо мамы и папы. Я помогаю разложить ситуацию.</p>
        </div>
      </div>
      <div className="chat">
        {progress.mentor.length === 0 && (
          <div className="bubble-he">Расскажи, что случилось. Можно одной фразой: где, кто и что ты почувствовал.</div>
        )}
        {progress.mentor.map((m) => (
          <div key={m.id} className={m.role === "child" ? "bubble-me" : "bubble-he"}>
            <p>{m.text}</p>
            {m.role === "mentor" && <Listen text={m.text} />}
            {m.scenarioId && (
              <Link to={`/lesson/${m.scenarioId}`}>Открыть похожую историю</Link>
            )}
          </div>
        ))}
        {busy && <div className="bubble-he">Думаю…</div>}
      </div>
      <div className="composer" style={{ marginTop: 12 }}>
        <input
          value={text}
          placeholder="Напиши, что случилось"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void send();
          }}
        />
        <button className="btn" type="button" style={{ width: "auto" }} onClick={() => void send()} disabled={busy}>
          Отправить
        </button>
      </div>
    </div>
  );
}
