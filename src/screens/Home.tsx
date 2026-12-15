import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { continueLesson, isoWeek, pickDaily, pickReview } from "../engine/recommend";
import { SKILL_MAP } from "../model/skills";
import { useStore } from "../state/ProgressContext";
import { earnedBadges } from "../engine/badges";
import { MentorMark } from "../visual/MentorArt";
import albertWebp from "../assets/academy/albert-orange.webp";
import catArt from "../assets/academy/cat.webp";
import girlArt from "../assets/academy/girl.webp";
import friendshipArt from "../assets/academy/friendship.webp";
import knitArt from "../assets/academy/albert-knit.webp";

export function Home() {
  const { progress, stories, update } = useStore();
  const daily = pickDaily(progress, stories);
  const review = pickReview(progress, stories);
  const cont = continueLesson(progress, [...stories, ...progress.custom]);
  const week = isoWeek();
  const mission = stories.find((s) => s.kind === "weekly" && s.id === weeklyId(week));
  const weekState = progress.weekly[week];
  const freshBadge = earnedBadges(progress, stories).find((b) => !progress.profile.seenAchievements.includes(b.id));
  const [install, setInstall] = useState(false);
  useEffect(() => {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const nav = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    setInstall(ios && !standalone && !progress.profile.installHint);
  }, [progress.profile.installHint]);

  useEffect(() => {
    const earned = earnedBadges(progress, stories).map((b) => b.id);
    const missing = earned.filter((id) => !progress.achievements.includes(id));
    if (!missing.length) return;
    update((p) => ({ ...p, achievements: Array.from(new Set([...p.achievements, ...missing])) }));
  }, [progress, stories, update]);

  return (
    <div className="home-split">
      <div>
        <section className="hero-albert">
          <div className="hero-photo">
            <img className="hero-person" src={albertWebp} alt="Альберт" />
            <img className="hero-cat" src={catArt} alt="" />
          </div>
          <div className="hero-copy">
            <h1>Привет, {progress.profile.name}!</h1>
            <p>Какое приключение выберем сегодня?</p>
          </div>
        </section>
        {install && (
          <div className="card">
            <h3>Можно поставить на экран «Домой»</h3>
            <p>Кнопка «Поделиться», затем «На экран Домой». Академия откроется как приложение и сохранит твои истории на этом телефоне.</p>
            <button
              className="btn secondary"
              type="button"
              onClick={() => update((p) => ({ ...p, profile: { ...p.profile, installHint: true } }))}
            >
              Понятно
            </button>
          </div>
        )}
        {progress.flags.recoveredAt && (
          <p className="note">Старые записи удалось прочитать не полностью. Новые занятия сохраняются как обычно.</p>
        )}
        {freshBadge && (
          <div className="card">
            <h3>Открылось: {freshBadge.title}</h3>
            <p>{freshBadge.line}</p>
            <button
              className="btn secondary"
              type="button"
              onClick={() =>
                update((p) => ({
                  ...p,
                  profile: { ...p.profile, seenAchievements: [...p.profile.seenAchievements, freshBadge.id] },
                }))
              }
            >
              Понятно
            </button>
          </div>
        )}
        {cont && (
          <article className="card">
            <h3>Продолжить</h3>
            <p>{cont.title}. Можно остановиться в любой момент, место сохранится.</p>
            <Link className="btn" to={`/lesson/${cont.id}`}>
              Вернуться в историю
            </Link>
          </article>
        )}
        {daily && (
          <article className="card">
            <div className="mentor-line">
              <MentorMark id={daily.mentor} size={56} />
              <div>
                <h3>История дня</h3>
                <p>
                  {daily.title}. Около {daily.minutes} минут, без таймера.
                </p>
              </div>
            </div>
            <Link className="btn" to={`/lesson/${daily.id}`} style={{ marginTop: 12 }}>
              Начать
            </Link>
          </article>
        )}
        {!daily && <p className="card">На открытом возрасте истории пока пройдены. Можно повторить любую с карты или открыть следующий возраст вместе с родителями.</p>}
      </div>
      <div>
        {review && review.id !== daily?.id && (
          <article className="card">
            <h3>Тренировка дня</h3>
            <p>Короткое возвращение к знакомой ситуации: {review.title}.</p>
            <Link className="btn secondary" to={`/lesson/${review.id}`}>
              Повторить
            </Link>
          </article>
        )}
        {mission && (
          <article className="card">
            <h3>История недели</h3>
            <p>{weekState?.done ? "На этой неделе ты уже заходил в большую историю. Можно перечитать." : mission.title}</p>
            <Link className="btn secondary" to={`/lesson/${mission.id}`}>
              {weekState?.done ? "Открыть снова" : "Зайти, когда будет время"}
            </Link>
          </article>
        )}
        <div className="grid-2 academy-tiles">
          <Link className="card academy-tile" to="/search">
            <img className="tile-art" src={catArt} alt="" loading="lazy" />
            <h3>Что делать, если…</h3>
            <p>Короткий ответ и фраза.</p>
          </Link>
          <Link className="card academy-tile" to="/happened">
            <img className="tile-art" src={knitArt} alt="" loading="lazy" />
            <h3>Со мной такое было</h3>
            <p>Разберём твой день.</p>
          </Link>
          <Link className="card academy-tile" to="/skills">
            <img className="tile-art" src={friendshipArt} alt="" loading="lazy" />
            <h3>Суперспособности</h3>
            <p>{Object.keys(SKILL_MAP).length} навыков на карте.</p>
          </Link>
          <Link className="card academy-tile" to="/trainers">
            <img className="tile-art" src={girlArt} alt="" loading="lazy" />
            <h3>Тренажёры</h3>
            <p>Лица, шутки, диалоги.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function weeklyId(week: string): string {
  const n = Number(week.slice(-2)) || 1;
  const ids = ["w-01", "w-02", "w-03", "w-04"];
  return ids[(n - 1) % ids.length];
}
