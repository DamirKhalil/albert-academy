import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { isoWeek } from "../engine/recommend";
import { SKILL_MAP } from "../model/skills";
import { EMOTION_NAME } from "../visual/cast";
import type { Emotion, Quality } from "../model/types";
import { overallQuality, useStore } from "../state/ProgressContext";
import { weeklyId } from "./Home";
import { Listen } from "../ui/Listen";
import { stopSpeak } from "../ui/speech";
import { Comic } from "../visual/Comic";
import { MentorMark } from "../visual/MentorArt";
import { MENTOR_MAP } from "../model/world";

const FACE_POOL: Emotion[] = ["sad", "angry", "scared", "happy", "ashamed", "confused", "calm", "hurt", "worried", "tired", "proud", "shy"];

function faces(ok: Emotion[], also: Emotion[]): Emotion[] {
  const set = [...ok, ...also];
  for (const emotion of FACE_POOL) {
    if (set.length >= 8) break;
    if (!set.includes(emotion)) set.push(emotion);
  }
  return set.slice(0, 8);
}

export function Lesson() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { findStory, progress, saveLesson, update } = useStore();
  const story = findStory(id);
  const saved = progress.lessons[id];
  const [step, setStep] = useState(saved?.completedAt ? 0 : saved?.step || 0);
  const [frame, setFrame] = useState(0);
  const [bins, setBins] = useState<Record<string, "fact" | "guess">>({});
  const [knowDone, setKnowDone] = useState(false);
  const [feel, setFeel] = useState<Record<string, Emotion[]>>({});
  const [moveId, setMoveId] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>(saved?.seenMoves || []);
  const [lang, setLang] = useState<"ru" | "es" | "ca" | "en">("ru");
  const [drillId, setDrillId] = useState<string | null>(null);

  useEffect(() => {
    const started = Date.now();
    return () => {
      const seconds = Math.min(20 * 60, Math.round((Date.now() - started) / 1000));
      if (seconds >= 1) saveLesson(id, { seconds: (saved?.seconds || 0) + seconds });
    };
    // resume timer per visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    setStep(saved?.completedAt ? 0 : saved?.step || 0);
    setFrame(0);
    setKnowDone(false);
    setMoveId(null);
    setDrillId(null);
    setSeen(saved?.seenMoves || []);
    // only when story changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const heard = useMemo(() => {
    if (!story) return "";
    if (step === 0) return story.frames[frame]?.caption || "";
    if (step === 1) return `${story.know.q} ${story.know.note}`;
    if (step === 2) return story.feel.q;
    if (step === 3) {
      const move = story.moves.find((m) => m.id === moveId);
      return move ? `${move.text}. ${move.outcome} ${move.mentor}` : "Как можно поступить?";
    }
    if (step === 4) return story.phrases.map((p) => p.ru).join(" ");
    if (step === 5) return story.rule;
    if (step === 6) return story.drill.q;
    return "История сохранена в твоей копилке.";
  }, [story, step, frame, moveId]);

  if (!story || !story.frames.length || !story.moves.length) {
    return (
      <div>
        <h1>Эта история пока не открылась</h1>
        <button className="btn" type="button" onClick={() => navigate("/home")}>
          На главную
        </button>
      </div>
    );
  }

  const go = (next: number) => {
    setStep(next);
    saveLesson(id, { step: next });
    stopSpeak();
  };

  const finish = () => {
    const drill = story.drill.items.find((d) => d.id === drillId);
    const qualities = seen
      .map((sid) => story.moves.find((m) => m.id === sid)?.quality)
      .filter((q): q is Quality => !!q);
    const best = qualities.includes("helpful") ? "helpful" : qualities.includes("mixed") ? "mixed" : qualities[0] || null;
    const quality = overallQuality(best, drill?.quality || null);
    saveLesson(id, {
      step: 7,
      completedAt: new Date().toISOString(),
      bestMove: best,
      drillQuality: drill?.quality || null,
      seenMoves: seen,
      quality,
      skill: story.skill,
    });
    if (!progress.rules.includes(story.id)) {
      update((p) => ({ ...p, rules: [...p.rules, story.id] }));
    }
    if (story.kind === "weekly") {
      const week = isoWeek();
      update((p) => ({
        ...p,
        weekly: { ...p.weekly, [week]: { missionId: weeklyId(week), step: 7, done: true } },
      }));
    }
    setStep(7);
  };

  return (
    <div>
      <div className="topbar" style={{ position: "sticky" }}>
        <button
          className="text-btn"
          type="button"
          onClick={() => {
            if (!story.frames.length) {
              navigate("/home");
              return;
            }
            saveLesson(id, { step });
            navigate("/home");
          }}
        >
          Закончить позже
        </button>
        <Listen text={heard} />
      </div>
      <div className="steps" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i} className={i < step ? "done" : i === step ? "on" : ""} />
        ))}
      </div>
      <div className="mentor-line">
        <MentorMark id={story.mentor} size={48} />
        <p className="muted">{MENTOR_MAP[story.mentor].name} рядом. {MENTOR_MAP[story.mentor].line}</p>
      </div>

      {step === 0 && (
        <div className="pop">
          <Comic scenario={story} index={frame} />
          <div className="row" style={{ marginTop: 12 }}>
            {frame > 0 && (
              <button className="btn secondary" type="button" onClick={() => setFrame((n) => n - 1)}>
                Назад
              </button>
            )}
            {frame < story.frames.length - 1 ? (
              <button className="btn" type="button" onClick={() => setFrame((n) => n + 1)}>
                Дальше
              </button>
            ) : (
              <button className="btn" type="button" onClick={() => go(1)}>
                Что тут произошло?
              </button>
            )}
          </div>
        </div>
      )}

      {step === 1 && (
        <section>
          <h1>Что мы знаем?</h1>
          <p>{story.know.q}</p>
          {story.know.items.map((item) => (
            <div key={item.id} className="card">
              <p>{item.text}</p>
              <div className="row">
                <button className={`choice ${bins[item.id] === "fact" ? "on" : ""}`} type="button" onClick={() => setBins((b) => ({ ...b, [item.id]: "fact" }))}>
                  Это точно
                </button>
                <button className={`choice ${bins[item.id] === "guess" ? "on" : ""}`} type="button" onClick={() => setBins((b) => ({ ...b, [item.id]: "guess" }))}>
                  Пока догадка
                </button>
              </div>
            </div>
          ))}
          {!knowDone ? (
            <button
              className="btn"
              type="button"
              disabled={story.know.items.some((item) => !bins[item.id])}
              onClick={() => {
                const match = story.know.items.filter((item) => bins[item.id] === item.kind).length / story.know.items.length;
                saveLesson(id, { knowMatch: match });
                setKnowDone(true);
              }}
            >
              Сверить
            </button>
          ) : (
            <div className="card">
              <h3>Как можно разложить</h3>
              <p>{story.know.note}</p>
              <ul>
                {story.know.items.map((item) => (
                  <li key={item.id}>
                    {item.kind === "fact" ? "Точно: " : "Пока не знаем: "}
                    {item.text}
                    {bins[item.id] === item.kind ? "" : " — ты разложил иначе, и это интересно."}
                  </li>
                ))}
              </ul>
              <button className="btn" type="button" onClick={() => go(2)}>
                А что чувствуют?
              </button>
            </div>
          )}
        </section>
      )}

      {step === 2 && (
        <section>
          <h1>Что могут чувствовать?</h1>
          <p>{story.feel.q} Можно отметить несколько. Здесь нет одной обязательной эмоции.</p>
          {story.feel.people.map((person) => (
            <div key={person.name}>
              <h2>{person.name}</h2>
              <div className="grid-2">
                {faces(person.ok, person.also).map((emotion) => {
                  const on = (feel[person.name] || []).includes(emotion);
                  return (
                    <button
                      key={emotion}
                      className={`emotion ${on ? "on" : ""}`}
                      type="button"
                      onClick={() =>
                        setFeel((prev) => {
                          const cur = prev[person.name] || [];
                          const next = on ? cur.filter((e) => e !== emotion) : [...cur, emotion];
                          return { ...prev, [person.name]: next };
                        })
                      }
                    >
                      <strong>{EMOTION_NAME[emotion]}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="note">{story.feel.note}</p>
          <button className="btn" type="button" onClick={() => go(3)}>
            Как поступить
          </button>
        </section>
      )}

      {step === 3 && !moveId && (
        <section>
          <h1>Как можно поступить?</h1>
          <p>Выбери путь и посмотри, что из него выйдет. Потом можно попробовать другой.</p>
          {story.moves.map((move) => (
            <button key={move.id} className={`choice ${seen.includes(move.id) ? "on" : ""}`} type="button" onClick={() => setMoveId(move.id)}>
              {move.text}
              {seen.includes(move.id) && <small>Этот путь ты уже смотрел</small>}
            </button>
          ))}
          {seen.length > 0 && (
            <button className="btn" type="button" onClick={() => go(4)}>
              К словам, которые можно сказать
            </button>
          )}
        </section>
      )}

      {step === 3 && moveId && (
        <section className="pop">
          {(() => {
            const move = story.moves.find((m) => m.id === moveId);
            if (!move) return null;
            return (
              <>
                <h1>{move.text}</h1>
                <div className="card">
                  <p>{move.outcome}</p>
                  <p>
                    <strong>{MENTOR_MAP[story.mentor].name}: </strong>
                    {move.mentor}
                  </p>
                </div>
                <div className="row">
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => {
                      setSeen((list) => (list.includes(move.id) ? list : [...list, move.id]));
                      saveLesson(id, { seenMoves: seen.includes(move.id) ? seen : [...seen, move.id] });
                      setMoveId(null);
                    }}
                  >
                    Другой вариант
                  </button>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      const nextSeen = seen.includes(move.id) ? seen : [...seen, move.id];
                      setSeen(nextSeen);
                      saveLesson(id, { seenMoves: nextSeen });
                      go(4);
                    }}
                  >
                    Дальше
                  </button>
                </div>
              </>
            );
          })()}
        </section>
      )}

      {step === 4 && (
        <section>
          <h1>Что можно сказать</h1>
          <div className="langs">
            {(["ru", "es", "ca", "en"] as const).map((code) => (
              <button key={code} className={lang === code ? "on" : ""} type="button" onClick={() => setLang(code)}>
                {code === "ru" ? "Русский" : code === "es" ? "Español" : code === "ca" ? "Català" : "English"}
              </button>
            ))}
          </div>
          {story.phrases.map((phrase) => {
            const key = `${story.id}:${phrase.ru}`;
            const savedPhrase = progress.savedPhrases.includes(key);
            return (
              <div key={phrase.ru} className="phrase">
                <p>{phrase[lang]}</p>
                <Listen text={phrase[lang]} lang={lang} />
                <button
                  className="text-btn"
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      savedPhrases: savedPhrase ? p.savedPhrases.filter((x) => x !== key) : [...p.savedPhrases, key],
                    }))
                  }
                >
                  {savedPhrase ? "В коллекции" : "Запомнить фразу"}
                </button>
              </div>
            );
          })}
          <button className="btn" type="button" onClick={() => go(5)}>
            Главная карточка
          </button>
        </section>
      )}

      {step === 5 && (
        <section>
          <h1>Запомни одну мысль</h1>
          <div className="rule">
            <MentorMark id={story.mentor} />
            <p>{story.rule}</p>
          </div>
          <p className="muted">Карточка останется в твоём справочнике.</p>
          <button
            className="btn"
            type="button"
            onClick={() => {
              if (!progress.rules.includes(story.id)) update((p) => ({ ...p, rules: [...p.rules, story.id] }));
              go(6);
            }}
          >
            Похожая ситуация
          </button>
        </section>
      )}

      {step === 6 && (
        <section>
          <h1>А если иначе?</h1>
          <p>{story.drill.q}</p>
          {story.drill.items.map((item) => (
            <button key={item.id} className={`choice ${drillId === item.id ? "on" : ""}`} type="button" onClick={() => setDrillId(item.id)}>
              {item.text}
            </button>
          ))}
          {drillId && (
            <div className="card">
              <p>{story.drill.items.find((d) => d.id === drillId)?.why}</p>
              <button className="btn" type="button" onClick={finish}>
                Закончить историю
              </button>
            </div>
          )}
          {story.safety && (
            <p className="warn">
              {story.safety === "emergency"
                ? "Если опасность уже сейчас — уходи в людное место и звони 112."
                : "Если страшно или больно, скажи об этом взрослому, которому доверяешь."}
            </p>
          )}
        </section>
      )}

      {step === 7 && (
        <section className="pop">
          <h1>Ты дошёл до конца</h1>
          <p>
            Навык: {SKILL_MAP[story.skill]?.title || "жизненный шаг"}. Можно остановиться. Место уже сохранено.
          </p>
          <div className="rule">
            <p>{story.rule}</p>
          </div>
          <Link className="btn" to="/home">
            Домой
          </Link>
          <button className="btn ghost" type="button" onClick={() => go(0)}>
            Посмотреть историю сначала
          </button>
        </section>
      )}
    </div>
  );
}
