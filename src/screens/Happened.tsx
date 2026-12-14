import { useState } from "react";
import { Link } from "react-router-dom";
import { draftFromText, reviewHappened } from "../engine/builder";
import type { Emotion, Happened as HappenedItem } from "../model/types";
import { useStore } from "../state/ProgressContext";
import { EMOTION_NAME } from "../visual/cast";

const FEELS: Emotion[] = ["sad", "angry", "scared", "ashamed", "hurt", "confused", "worried", "happy"];
const STEPS = ["Где это было?", "Кто там был?", "Что случилось?", "Что ты почувствовал?", "Что ты сделал?", "Что было потом?", "Как хочешь поступить в следующий раз?"];

export function Happened() {
  const { progress, stories, update } = useStore();
  const [step, setStep] = useState(0);
  const [where, setWhere] = useState("");
  const [who, setWho] = useState("");
  const [what, setWhat] = useState("");
  const [feeling, setFeeling] = useState<Emotion[]>([]);
  const [did, setDid] = useState("");
  const [thenWhat, setThenWhat] = useState("");
  const [next, setNext] = useState("");
  const [made, setMade] = useState<HappenedItem | null>(null);
  const values = [where, who, what, "", did, thenWhat, next];
  const setters = [setWhere, setWho, setWhat, null, setDid, setThenWhat, setNext];

  const build = () => {
    const review = reviewHappened({ what, feeling, did, next }, stories);
    const item: HappenedItem = {
      id: `life-${Date.now().toString(36)}`,
      at: new Date().toISOString(),
      where,
      who,
      what,
      feeling,
      did,
      thenWhat,
      next,
      share: false,
      lessonRequested: false,
      review,
    };
    update((p) => ({ ...p, happened: [item, ...p.happened].slice(0, 80) }));
    setMade(item);
  };

  if (made) {
    return (
      <div>
        <h1>Твой разбор</h1>
        {made.review.explanations.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <h2>Что можно сделать иначе</h2>
        <ul>
          {made.review.alternatives.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="phrase">{made.review.phrase}</div>
        {made.review.adult && <p className="warn">{made.review.adult}</p>}
        {made.review.scenarioId && (
          <Link className="btn" to={`/lesson/${made.review.scenarioId}`}>
            Похожая история
          </Link>
        )}
        <button
          className="btn secondary"
          type="button"
          onClick={() =>
            update((p) => ({
              ...p,
              happened: p.happened.map((h) => (h.id === made.id ? { ...h, share: true } : h)),
            }))
          }
        >
          Показать родителям
        </button>
        <button
          className="btn ghost"
          type="button"
          onClick={() => {
            const draft = draftFromText({ text: `${where}. ${who}. ${what}` });
            update((p) => ({
              ...p,
              drafts: [draft, ...p.drafts],
              happened: p.happened.map((h) => (h.id === made.id ? { ...h, lessonRequested: true, lessonId: draft.id } : h)),
            }));
          }}
        >
          Попросить иллюстрированную историю
        </button>
        <p className="muted">История появится у тебя после того, как родитель её прочитает и откроет.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Со мной такое было</h1>
      <p className="lede">
        Шаг {step + 1} из {STEPS.length}. Можно остановиться: ничего не запишется, пока не дойдёшь до конца.
      </p>
      <h2>{STEPS[step]}</h2>
      {step === 3 ? (
        <div className="grid-2">
          {FEELS.map((emotion) => (
            <button
              key={emotion}
              className={`emotion ${feeling.includes(emotion) ? "on" : ""}`}
              type="button"
              onClick={() => setFeeling((list) => (list.includes(emotion) ? list.filter((e) => e !== emotion) : [...list, emotion]))}
            >
              {EMOTION_NAME[emotion]}
            </button>
          ))}
        </div>
      ) : (
        <label className="field">
          <span className="sr">{STEPS[step]}</span>
          <textarea rows={4} value={values[step]} onChange={(e) => setters[step]?.(e.target.value)} />
        </label>
      )}
      <div className="row">
        {step > 0 && (
          <button className="btn secondary" type="button" onClick={() => setStep((n) => n - 1)}>
            Назад
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button className="btn" type="button" onClick={() => setStep((n) => n + 1)}>
            Дальше
          </button>
        ) : (
          <button className="btn" type="button" disabled={!what.trim()} onClick={build}>
            Собрать разбор
          </button>
        )}
      </div>
      {progress.happened.length > 0 && (
        <section>
          <h2>Прошлые разборы</h2>
          {progress.happened.slice(0, 5).map((item) => (
            <article key={item.id} className="card">
              <h3>{item.what.slice(0, 80)}</h3>
              <p>{item.review.phrase}</p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
