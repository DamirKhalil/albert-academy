import { Link, useParams } from "react-router-dom";
import { ageAllowed } from "../engine/recommend";
import { LOCATIONS, LOCATION_MAP, MODULE_MAP } from "../model/world";
import { useStore } from "../state/ProgressContext";
import { MentorMark } from "../visual/MentorArt";
import teacherArt from "../assets/academy/teacher.webp";
import friendshipArt from "../assets/academy/friendship.webp";
import boundariesArt from "../assets/academy/boundaries.webp";

export function MapPage() {
  const { loc } = useParams();
  const { stories, progress } = useStore();
  const place = loc ? LOCATION_MAP[loc as keyof typeof LOCATION_MAP] : undefined;
  if (!place) {
    return (
      <div>
        <h1>Карта города</h1>
        <p className="lede">Десять мест. В каждом — живые ситуации, не правила наизусть.</p>
        <div className="places">
          {LOCATIONS.map((item) => {
            const total = stories.filter((s) => item.modules.includes(s.module) && s.kind === "story" && ageAllowed(s.age, progress)).length;
            const done = stories.filter((s) => item.modules.includes(s.module) && progress.lessons[s.id]?.completedAt).length;
            return (
              <Link key={item.id} className="card place" to={`/map/${item.id}`}>
                <MentorMark id={item.mentor} />
                <span>
                  <strong>{item.title}</strong>
                  <span>
                    {item.blurb} Открыто историй: {done} из {total}.
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }
  const list = stories.filter((s) => place.modules.includes(s.module) && s.kind === "story");
  const custom = progress.custom.filter((s) => place.modules.includes(s.module));
  return (
    <div>
      <Link to="/map">Все места</Link>
      <h1>{place.title}</h1>
      <p className="lede">{place.blurb}</p>
      <div className="mentor-line location-intro">
        {place.modules.includes("school") ? <img src={teacherArt} alt="" /> : place.modules.includes("friendship") ? <img src={friendshipArt} alt="" /> : place.modules.includes("boundaries") ? <img src={boundariesArt} alt="" /> : <MentorMark id={place.mentor} />}
        <p>{MODULE_MAP[place.modules[0]].blurb}</p>
      </div>
      {[...list, ...custom].map((s) => {
        const open = s.custom || ageAllowed(s.age, progress);
        const state = progress.lessons[s.id];
        return (
          <article key={s.id} className="card">
            <h3>{s.title}</h3>
            <p>
              {s.goal} {state?.completedAt ? "Уже проходил." : state ? "Начата." : ""}
            </p>
            {open ? (
              <Link className="btn" to={`/lesson/${s.id}`}>
                {state?.completedAt ? "Открыть снова" : "Войти"}
              </Link>
            ) : (
              <p className="note">Эта история для чуть более старшего возраста. Её можно открыть вместе с родителями.</p>
            )}
          </article>
        );
      })}
      {!list.length && <p>Истории для этого места ещё собираются. Загляни в другие двери.</p>}
    </div>
  );
}
