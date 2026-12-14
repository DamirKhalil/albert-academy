import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { draftFromText } from "../engine/builder";
import { moduleStats, timeLabel } from "../engine/recommend";
import { clearPinFails, hashPin, makeSalt, pinWaitLeft, registerPinFail, weakPin } from "../engine/pin";
import { exportBackup, importBackup } from "../engine/storage";
import { SKILLS } from "../model/skills";
import { AGE_ORDER, type ModuleId, type Scenario } from "../model/types";
import { MODULES } from "../model/world";
import { useStore } from "../state/ProgressContext";

export function Parent() {
  const { progress, stories, update, replace } = useStore();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [error, setError] = useState("");
  const [fails, setFails] = useState(0);
  const [wait, setWait] = useState(0);
  const [forgot, setForgot] = useState(false);
  const [forgotText, setForgotText] = useState("");
  const [note, setNote] = useState("");
  const [draftText, setDraftText] = useState("");
  const hasPin = !!progress.parent.pinHash;

  useEffect(() => {
    if (!wait) return;
    const t = window.setInterval(() => setWait(pinWaitLeft()), 500);
    return () => window.clearInterval(t);
  }, [wait]);

  const enter = async () => {
    if (pinWaitLeft() > 0) {
      setWait(pinWaitLeft());
      setError("Подожди немного и попробуй снова.");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("Нужны 4 цифры.");
      return;
    }
    if (!hasPin) {
      if (pin !== pin2) {
        setError("Коды не совпали.");
        return;
      }
      const salt = makeSalt();
      const pinHash = await hashPin(pin, salt);
      update((p) => ({ ...p, parent: { ...p.parent, pinHash, pinSalt: salt } }));
      setUnlocked(true);
      setPin("");
      setPin2("");
      return;
    }
    const hash = await hashPin(pin, progress.parent.pinSalt || "");
    if (hash !== progress.parent.pinHash) {
      const next = fails + 1;
      setFails(next);
      const pause = registerPinFail(next);
      setWait(pause);
      setError(pause ? "Подожди немного и попробуй снова." : "Код не подошёл.");
      return;
    }
    clearPinFails();
    setFails(0);
    setUnlocked(true);
  };

  if (!unlocked) {
    return (
      <div className="page" style={{ paddingTop: 24 }}>
        <h1>Кабинет родителей</h1>
        <p>Простой замок, чтобы этот раздел не открывался случайно. Это не защита банка.</p>
        {!hasPin && <p>Придумайте 4 цифры. Ребёнку этот код лучше не говорить вслух при установке.</p>}
        <label className="field">
          <span>Код</span>
          <input inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} />
        </label>
        {!hasPin && (
          <label className="field">
            <span>Ещё раз</span>
            <input inputMode="numeric" maxLength={4} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, "").slice(0, 4))} />
          </label>
        )}
        {weakPin(pin) && <p className="note">Такой код легко угадать. Можно оставить, если так удобнее.</p>}
        {error && <p className="warn">{error}</p>}
        <button className="btn" type="button" onClick={() => void enter()}>
          {hasPin ? "Открыть" : "Сохранить код и открыть"}
        </button>
        {hasPin && (
          <button className="btn ghost" type="button" onClick={() => setForgot(true)}>
            Забыли код?
          </button>
        )}
        {forgot && (
          <div className="card">
            <p>Код хранится только на этом устройстве. Сброс откроет кабинет заново и не удалит уроки. Кнопка появится через несколько секунд.</p>
            <ForgotReset
              text={forgotText}
              setText={setForgotText}
              onReset={() => {
                update((p) => ({ ...p, parent: { ...p.parent, pinHash: null, pinSalt: null } }));
                setForgot(false);
                setError("Код сброшен. Задайте новый.");
              }}
            />
          </div>
        )}
        <p>
          <Link to={progress.profile.onboarded ? "/home" : "/"}>Назад</Link>
        </p>
      </div>
    );
  }

  const order = MODULES.map((m) => m.id);
  const stats = moduleStats(progress, stories).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const risky = stats.filter((s) => s.risky > 0).sort((a, b) => b.risky - a.risky).slice(0, 3);
  const transfer = stats.reduce((s, row) => s + row.transfer, 0);
  const done = Object.values(progress.lessons).filter((l) => l.completedAt).length;
  const weak = SKILLS.filter((skill) => {
    const cards = Object.values(progress.srs).filter((c) => c.skill === skill.id);
    return cards.some((c) => c.lapses > 0) || (cards.length > 0 && cards.every((c) => c.reps < 2));
  }).slice(0, 3);

  return (
    <div>
      <h1>Кабинет родителей</h1>
      <p className="lede">Здесь только то, какие истории ребёнок открывал и где выбор чаще был резким. Это не оценка ребёнка.</p>
      <div className="grid-2">
        <article className="card">
          <h3>{done}</h3>
          <p>историй до конца</p>
        </article>
        <article className="card">
          <h3>{timeLabel(progress)}</h3>
          <p>{timeLabel(progress) === "меньше минуты" ? "в историях" : "минут в историях"}</p>
        </article>
        <article className="card">
          <h3>{transfer}</h3>
          <p>раз принцип удержался и в похожей ситуации</p>
        </article>
        <article className="card">
          <h3>{progress.sessions.length}</h3>
          <p>заметок о заходах</p>
        </article>
      </div>
      <h2>По местам</h2>
      {stats.map((row) => (
        <div key={row.id} className="card">
          <strong>{row.title}</strong>
          <p>
            {row.done} из {row.total}. Бережных путей: {row.helpful}. Резких: {row.risky}.
          </p>
          <div className="bar">
            <span style={{ width: row.total ? `${Math.round((row.done / row.total) * 100)}%` : "0%" }} />
          </div>
        </div>
      ))}
      <h2>Где выбор часто резкий</h2>
      {risky.length === 0 && <p>Пока такого узора нет. Это не оценка ребёнка.</p>}
      {risky.map((row) => (
        <p key={row.id}>
          {row.title}: резкий путь в {row.risky} историях. Имеет смысл вернуться без разбора «кто виноват», просто ещё раз пройти историю вместе.
        </p>
      ))}
      <h2>Что потренировать на неделе</h2>
      <div className="chips">
        {MODULES.map((m) => {
          const on = progress.parent.priorities.includes(m.id);
          return (
            <button
              key={m.id}
              className={`chip ${on ? "on" : ""}`}
              type="button"
              onClick={() =>
                update((p) => {
                  const has = p.parent.priorities.includes(m.id);
                  const priorities = has
                    ? p.parent.priorities.filter((id) => id !== m.id)
                    : [...p.parent.priorities, m.id].slice(-3);
                  return { ...p, parent: { ...p.parent, priorities } };
                })
              }
            >
              {m.title}
            </button>
          );
        })}
      </div>
      <p className="muted">Можно отметить до трёх. История дня будет чаще приходить отсюда.</p>
      <h2>Какой возраст открыт</h2>
      {AGE_ORDER.map((band) => (
        <label key={band} className="card" style={{ display: "flex", justifyContent: "space-between" }}>
          <span>{band}</span>
          <input
            type="checkbox"
            checked={progress.parent.unlockedBands.includes(band)}
            onChange={(e) =>
              update((p) => {
                const set = new Set(p.parent.unlockedBands);
                if (e.target.checked) set.add(band);
                else if (band !== "9-10") set.delete(band);
                return { ...p, parent: { ...p.parent, unlockedBands: AGE_ORDER.filter((b) => set.has(b)) } };
              })
            }
          />
        </label>
      ))}
      <p className="note">Истории 12–14 лет — про компанию, деньги, дорогу и симпатию без взрослых подробностей. Их можно открыть, когда будете готовы.</p>
      <h2>Семейные упражнения</h2>
      {(weak.length ? weak : SKILLS.slice(0, 2)).map((skill) => (
        <article key={skill.id} className="card">
          <h3>{skill.title}</h3>
          <p>{skill.family}</p>
        </article>
      ))}
      <h2>Конструктор истории</h2>
      <p>Опишите ситуацию своими словами. Получится черновик. Прочитайте его и только потом откройте ребёнку.</p>
      <textarea rows={4} value={draftText} onChange={(e) => setDraftText(e.target.value)} placeholder="Сегодня он расстроился, потому что…" />
      <button
        className="btn"
        type="button"
        onClick={() => {
          const draft = draftFromText({ text: draftText, module: guessModule(draftText) });
          update((p) => ({ ...p, drafts: [draft, ...p.drafts] }));
          setDraftText("");
          setNote("Черновик собран. Проверьте текст ниже.");
        }}
      >
        Собрать черновик
      </button>
      {progress.drafts.map((draft) => (
        <DraftEditor
          key={draft.id}
          draft={draft}
          onChange={(next) => update((p) => ({ ...p, drafts: p.drafts.map((d) => (d.id === next.id ? next : d)) }))}
          onApprove={() =>
            update((p) => ({
              ...p,
              custom: [draft, ...p.custom.filter((s) => s.id !== draft.id)],
              drafts: p.drafts.filter((d) => d.id !== draft.id),
            }))
          }
          onDrop={() => update((p) => ({ ...p, drafts: p.drafts.filter((d) => d.id !== draft.id) }))}
        />
      ))}
      <h2>Просит разобрать</h2>
      {progress.happened.filter((h) => h.share || h.lessonRequested).length === 0 && <p>Ребёнок пока ничего не отмечал для вас.</p>}
      {progress.happened
        .filter((h) => h.share || h.lessonRequested)
        .map((h) => (
          <article key={h.id} className="card">
            <p>
              {h.where}. {h.who}. {h.what}
            </p>
            <p>{h.review.phrase}</p>
            {h.review.adult && <p className="warn">{h.review.adult}</p>}
          </article>
        ))}
      <h2>Кодовое слово</h2>
      <label className="card" style={{ display: "flex", gap: 12, justifyContent: "space-between" }}>
        <span>Мы договорились о кодовом слове дома. В детской части оно не показывается и здесь не хранится.</span>
        <input
          type="checkbox"
          checked={progress.parent.codewordDiscussed}
          onChange={(e) => update((p) => ({ ...p, parent: { ...p.parent, codewordDiscussed: e.target.checked } }))}
        />
      </label>
      <h2>Наставник с внешней моделью</h2>
      <p className="note">
        По умолчанию наставник отвечает сам, без ключа и без интернета. Если вписать адрес, текст ребёнка уйдёт на этот адрес. В опасных темах ответ всё равно останется местным.
      </p>
      <label className="field">
        <span>Адрес, необязательно</span>
        <input
          value={progress.parent.mentorEndpoint}
          onChange={(e) => update((p) => ({ ...p, parent: { ...p.parent, mentorEndpoint: e.target.value } }))}
          placeholder="https://…"
        />
      </label>
      <label className="field">
        <span>Ключ, если он нужен адресу</span>
        <input
          type="password"
          value={progress.parent.mentorToken}
          onChange={(e) => update((p) => ({ ...p, parent: { ...p.parent, mentorToken: e.target.value } }))}
        />
      </label>
      <h2>Копия и удаление</h2>
      <button
        className="btn secondary"
        type="button"
        onClick={() => {
          const blob = new Blob([JSON.stringify(exportBackup(progress))], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "albert-academy-backup.json";
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        Скачать резервную копию
      </button>
      <label className="btn secondary" style={{ marginTop: 8 }}>
        Загрузить копию
        <input
          className="sr"
          type="file"
          accept="application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const next = importBackup(await file.text());
              replace(next);
              setNote("Копия загружена.");
            } catch (err) {
              setNote(err instanceof Error ? err.message : "Файл не подошёл.");
            }
          }}
        />
      </label>
      <button className="btn ghost" type="button" onClick={() => update((p) => ({ ...p, mentor: [] }))}>
        Удалить переписку с наставником
      </button>
      <button className="btn ghost" type="button" onClick={() => update((p) => ({ ...p, happened: [] }))}>
        Удалить разборы «со мной такое было»
      </button>
      <button
        className="btn ghost"
        type="button"
        onClick={() => {
          if (window.confirm("Стереть уроки, карточки и переписку? Имя и код родителей останутся.")) {
            update((p) => ({
              ...p,
              lessons: {},
              srs: {},
              rules: [],
              savedPhrases: [],
              achievements: [],
              sessions: [],
              mentor: [],
              happened: [],
              custom: [],
              drafts: [],
              last: undefined,
              weekly: {},
            }));
          }
        }}
      >
        Стереть учебные данные
      </button>
      {note && <p className="ok">{note}</p>}
      <p>
        <Link to="/home">К ребёнку</Link>
      </p>
    </div>
  );
}

function ForgotReset({ text, setText, onReset }: { text: string; setText: (v: string) => void; onReset: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 20000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <>
      <input value={text} placeholder="Я родитель" onChange={(e) => setText(e.target.value)} />
      <button className="btn" type="button" disabled={!ready || text.trim().toLowerCase() !== "я родитель"} onClick={onReset}>
        {ready ? "Сбросить код" : "Кнопка появится через несколько секунд"}
      </button>
    </>
  );
}

function DraftEditor({
  draft,
  onChange,
  onApprove,
  onDrop,
}: {
  draft: Scenario;
  onChange: (next: Scenario) => void;
  onApprove: () => void;
  onDrop: () => void;
}) {
  return (
    <article className="card">
      <label className="field">
        <span>Название</span>
        <input value={draft.title} onChange={(e) => onChange({ ...draft, title: e.target.value })} />
      </label>
      <label className="field">
        <span>Карточка-мысль</span>
        <textarea rows={3} value={draft.rule} onChange={(e) => onChange({ ...draft, rule: e.target.value })} />
      </label>
      {draft.moves.map((move, index) => (
        <label key={move.id} className="field">
          <span>Вариант {index + 1}</span>
          <input
            value={move.text}
            onChange={(e) =>
              onChange({
                ...draft,
                moves: draft.moves.map((m) => (m.id === move.id ? { ...m, text: e.target.value } : m)),
              })
            }
          />
        </label>
      ))}
      <button className="btn" type="button" onClick={onApprove}>
        Открыть ребёнку
      </button>
      <button className="btn ghost" type="button" onClick={onDrop}>
        Убрать черновик
      </button>
      <Link to={`/lesson/${draft.id}`}>Посмотреть, как увидит ребёнок</Link>
    </article>
  );
}

function guessModule(text: string): ModuleId {
  if (/школ|учител/.test(text)) return "school";
  if (/друг/.test(text)) return "friendship";
  if (/сестр|мама|папа/.test(text)) return "family";
  return "emotions";
}
