import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { GUIDES } from "../content/guides";
import { matches } from "../engine/search";
import { useStore } from "../state/ProgressContext";
import { Listen } from "../ui/Listen";

export function Encyclopedia() {
  const { stories } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(GUIDES[0]?.id || null);
  const guides = useMemo(
    () => GUIDES.filter((g) => matches(q, `${g.title} ${g.explain} ${g.keys.join(" ")}`)),
    [q],
  );
  const foundStories = useMemo(
    () =>
      stories
        .filter((s) => s.kind === "story" && matches(q, `${s.title} ${s.goal} ${s.rule} ${s.keys.join(" ")}`))
        .slice(0, 8),
    [q, stories],
  );
  const guide = guides.find((g) => g.id === open) || guides[0];
  return (
    <div>
      <h1>Что делать, если…</h1>
      <p className="lede">Напиши своими словами или выбери вопрос.</p>
      <input className="search" value={q} placeholder="Например: меня обидели" onChange={(e) => setQ(e.target.value)} />
      <div className="chips" style={{ margin: "12px 0" }}>
        {GUIDES.map((g) => (
          <button key={g.id} className={`chip ${guide?.id === g.id ? "on" : ""}`} type="button" onClick={() => setOpen(g.id)}>
            {g.title.replace("Что делать, если ", "")}
          </button>
        ))}
      </div>
      {guide && (
        <article className="card">
          <h2>{guide.title}</h2>
          <Listen text={`${guide.explain} ${guide.phrases.ru}`} />
          <p>{guide.explain}</p>
          <h3>Почему так бывает</h3>
          <ul>
            {guide.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <h3>Что можно сделать</h3>
          <ul>
            {guide.ways.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="phrase">
            <strong>Фраза</strong>
            <p>{guide.phrases.ru}</p>
            <p>{guide.phrases.es}</p>
            <p>{guide.phrases.ca}</p>
            <p>{guide.phrases.en}</p>
          </div>
          <p>
            <strong>Пример. </strong>
            {guide.example}
          </p>
          {guide.adult && <p className="warn">{guide.adult}</p>}
          <Link className="btn" to="/map">
            Открыть тренировки на карте
          </Link>
        </article>
      )}
      {q && (
        <section>
          <h2>Похожие истории</h2>
          {foundStories.map((s) => (
            <Link key={s.id} className="card" to={`/lesson/${s.id}`}>
              <h3>{s.title}</h3>
              <p>{s.goal}</p>
            </Link>
          ))}
          {!foundStories.length && !guides.length && <p>Я не нашёл точных слов. Попробуй короче: «злюсь», «друг», «страшно».</p>}
        </section>
      )}
    </div>
  );
}
