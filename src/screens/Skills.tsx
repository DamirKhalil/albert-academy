import { ageAllowed } from "../engine/recommend";
import { skillWarmth, WARMTH_LABEL } from "../engine/srs";
import { SKILLS } from "../model/skills";
import { MODULE_MAP } from "../model/world";
import { useStore } from "../state/ProgressContext";

export function Skills() {
  const { progress, stories } = useStore();
  return (
    <div>
      <h1>Мои суперспособности</h1>
      <p className="lede">Это не оценки. Это места, где ты уже бывал, и места, которые ещё впереди.</p>
      {SKILLS.map((skill) => {
        const cards = Object.values(progress.srs).filter((c) => c.skill === skill.id);
        const reps = cards.reduce((s, c) => s + c.reps, 0);
        const lapses = cards.reduce((s, c) => s + c.lapses, 0);
        const warmth = skillWarmth(reps, lapses);
        const related = stories.filter((s) => s.skill === skill.id && s.kind === "story" && ageAllowed(s.age, progress));
        return (
          <article key={skill.id} className="card">
            <h3>{skill.title}</h3>
            <p>{skill.about}</p>
            <p>
              <strong>{WARMTH_LABEL[warmth]}</strong>
              <span className="muted"> · {MODULE_MAP[skill.module].title}</span>
            </p>
            <div className="bar" aria-hidden="true">
              <span style={{ width: warmth === "yours" ? "100%" : warmth === "steady" ? "66%" : warmth === "spark" ? "33%" : "6%" }} />
            </div>
            {related[0] && (
              <a className="btn secondary" href={`#/lesson/${related[0].id}`} style={{ marginTop: 10 }}>
                История: {related[0].title}
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}
