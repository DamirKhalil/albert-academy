import { allBadges } from "../engine/badges";
import { MENTORS } from "../model/world";
import { useStore } from "../state/ProgressContext";
import { MentorMark } from "../visual/MentorArt";

export function Collection() {
  const { progress, stories } = useStore();
  const rules = stories.filter((s) => progress.rules.includes(s.id));
  const phrases = progress.savedPhrases
    .map((key) => {
      const [id, ...rest] = key.split(":");
      const ru = rest.join(":");
      const story = stories.find((s) => s.id === id) || progress.custom.find((s) => s.id === id);
      const phrase = story?.phrases.find((p) => p.ru === ru);
      return phrase ? { ...phrase, from: story?.title || "" } : null;
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  const badges = allBadges();
  return (
    <div>
      <h1>Моя коллекция</h1>
      <h2>Карточки</h2>
      {rules.length === 0 && <p className="muted">Здесь появятся главные мысли из историй.</p>}
      {rules.map((s) => (
        <article key={s.id} className="rule">
          <p>{s.rule}</p>
          <span className="muted">{s.title}</span>
        </article>
      ))}
      <h2>Фразы</h2>
      {phrases.length === 0 && <p className="muted">В истории можно нажать «запомнить фразу».</p>}
      {phrases.map((p) => (
        <article key={p.ru} className="phrase">
          <p>{p.ru}</p>
          <p>{p.es}</p>
          <p>{p.ca}</p>
          <p>{p.en}</p>
          <span className="muted">{p.from}</span>
        </article>
      ))}
      <h2>Наставники</h2>
      <div className="places">
        {MENTORS.map((m) => (
          <article key={m.id} className="card mentor-line">
            <MentorMark id={m.id} />
            <div>
              <h3>{m.name}</h3>
              <p>{m.line}</p>
            </div>
          </article>
        ))}
      </div>
      <h2>Открытое</h2>
      {badges.map((b) => {
        const on = progress.achievements.includes(b.id);
        return (
          <article key={b.id} className="card" style={{ opacity: on ? 1 : 0.55 }}>
            <h3>{b.title}</h3>
            <p>{on ? b.line : "Появится само, когда ты побываешь в нескольких историях. Пропускать дни можно."}</p>
          </article>
        );
      })}
    </div>
  );
}
