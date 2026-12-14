import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DETECTIVE, DIALOGUES, EXTRA_PHRASES, JUSTICE, ROLES, TONES } from "../content/practice";
import { useStore } from "../state/ProgressContext";
import { Listen } from "../ui/Listen";
import { speak } from "../ui/speech";
import { Character } from "../visual/Character";
import { EMOTION_NAME } from "../visual/cast";
import { Comic } from "../visual/Comic";
import type { Emotion, Scenario } from "../model/types";

const CARDS = [
  ["detective", "Детектив эмоций", "Лицо, поза и вопрос, а не чтение мыслей."],
  ["phrases", "Переводчик фраз", "Одна и та же мысль на четырёх языках."],
  ["justice", "Лаборатория справедливости", "Короткий спор, где важны несколько людей."],
  ["dialogue", "Тренажёр диалогов", "Учитель, друг, родитель, незнакомец, тренер, продавец."],
  ["plans", "Симулятор планов", "День ломается. Ищем другой ход."],
  ["roles", "Поменяйся ролями", "Одна история глазами разных людей."],
  ["builder", "Конструктор решения", "Собери ответ из шагов."],
  ["tone", "Тренажёр интонаций", "Одна фраза, разный смысл."],
];

export function Trainers() {
  const { kind, item } = useParams();
  if (!kind) {
    return (
      <div>
        <h1>Тренажёры</h1>
        <p className="lede">Короткие залы. Их можно бросить на середине.</p>
        <div className="sheet">
          {CARDS.map(([id, title, note]) => (
            <Link key={id} to={`/trainers/${id}`}>
              <span>
                {title}
                <small style={{ display: "block", fontWeight: 600, color: "var(--muted)" }}>{note}</small>
              </span>
              <span>→</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }
  if (kind === "detective") return <Detective item={item} />;
  if (kind === "phrases") return <Phrases />;
  if (kind === "justice") return <Justice item={item} />;
  if (kind === "dialogue") return <DialoguePlay item={item} />;
  if (kind === "plans") return <Plans />;
  if (kind === "roles") return <Roles item={item} />;
  if (kind === "builder") return <Builder />;
  if (kind === "tone") return <Tones item={item} />;
  return <p>Такого зала нет.</p>;
}

function Detective({ item }: { item?: string }) {
  const card = DETECTIVE.find((c) => c.id === item) || null;
  const [picked, setPicked] = useState<Emotion[]>([]);
  if (!card) {
    return (
      <div>
        <Link to="/trainers">Все тренажёры</Link>
        <h1>Детектив эмоций</h1>
        {DETECTIVE.map((c) => (
          <Link key={c.id} className="card" to={`/trainers/detective/${c.id}`}>
            <h3>{c.title}</h3>
          </Link>
        ))}
      </div>
    );
  }
  const hit = picked.some((e) => card.ok.includes(e));
  return (
    <div>
      <Link to="/trainers/detective">Все лица</Link>
      <h1>{card.title}</h1>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Character actor={card.actor} emotion={card.emotion} />
      </div>
      <ul>
        {card.cues.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="chips">
        {(["sad", "angry", "scared", "happy", "shy", "tired", "hurt", "ashamed", "worried", "confused"] as Emotion[]).map((e) => (
          <button
            key={e}
            className={`chip ${picked.includes(e) ? "on" : ""}`}
            type="button"
            onClick={() => setPicked((list) => (list.includes(e) ? list.filter((x) => x !== e) : [...list, e]))}
          >
            {EMOTION_NAME[e]}
          </button>
        ))}
      </div>
      {picked.length > 0 && (
        <div className="card">
          <p>{hit ? "Такое чувство здесь возможно." : "Тоже можно так назвать. В этой сцене сильнее другое."}</p>
          <p>{card.note}</p>
          <p>
            <strong>Как уточнить: </strong>
            {card.ask}
          </p>
        </div>
      )}
    </div>
  );
}

function Phrases() {
  const { stories, progress } = useStore();
  const [q, setQ] = useState("");
  const [lang, setLang] = useState<"ru" | "es" | "ca" | "en">("es");
  const list = useMemo(() => {
    const fromStories = stories.flatMap((s) => s.phrases.map((p) => ({ ...p, when: s.title })));
    const all = [...EXTRA_PHRASES, ...fromStories];
    const query = q.trim().toLowerCase();
    return all.filter((p) => !query || `${p.ru} ${p.es} ${p.ca} ${p.en} ${p.when}`.toLowerCase().includes(query)).slice(0, 40);
  }, [q, stories]);
  return (
    <div>
      <Link to="/trainers">Все тренажёры</Link>
      <h1>Переводчик фраз</h1>
      <div className="langs">
        {(["es", "ca", "en", "ru"] as const).map((code) => (
          <button key={code} className={lang === code ? "on" : ""} type="button" onClick={() => setLang(code)}>
            {code}
          </button>
        ))}
      </div>
      <input className="search" value={q} placeholder="Поиск фразы" onChange={(e) => setQ(e.target.value)} />
      {list.map((p) => (
        <article key={p.ru + p.when} className="phrase">
          <span className="muted">{p.when}</span>
          <p>{lang === "ru" ? p.ru : p[lang]}</p>
          <p className="muted">{p.ru}</p>
          {progress.profile.speech && <Listen text={lang === "ru" ? p.ru : p[lang]} lang={lang} />}
        </article>
      ))}
    </div>
  );
}

function Justice({ item }: { item?: string }) {
  const card = JUSTICE.find((c) => c.id === item);
  const [id, setId] = useState<number | null>(null);
  if (!card) {
    return (
      <div>
        <Link to="/trainers">Все тренажёры</Link>
        <h1>Лаборатория справедливости</h1>
        {JUSTICE.map((c) => (
          <Link key={c.id} className="card" to={`/trainers/justice/${c.id}`}>
            <h3>{c.title}</h3>
          </Link>
        ))}
      </div>
    );
  }
  return (
    <div>
      <Link to="/trainers/justice">Все дела</Link>
      <h1>{card.title}</h1>
      <p>{card.text}</p>
      {card.options.map((op, index) => (
        <button key={op.text} className={`choice ${id === index ? "on" : ""}`} type="button" onClick={() => setId(index)}>
          {op.text}
        </button>
      ))}
      {id !== null && <div className="card">{card.options[id].why}</div>}
    </div>
  );
}

function DialoguePlay({ item }: { item?: string }) {
  const dialogue = DIALOGUES.find((d) => d.id === item);
  const [nodeId, setNodeId] = useState(dialogue?.start || "");
  const [note, setNote] = useState("");
  if (!dialogue) {
    return (
      <div>
        <Link to="/trainers">Все тренажёры</Link>
        <h1>Диалоги</h1>
        {DIALOGUES.map((d) => (
          <Link key={d.id} className="card" to={`/trainers/dialogue/${d.id}`}>
            <h3>{d.title}</h3>
            <p>{d.with}</p>
          </Link>
        ))}
      </div>
    );
  }
  const node = dialogue.nodes[nodeId] || dialogue.nodes[dialogue.start];
  return (
    <div>
      <Link to="/trainers/dialogue">Все разговоры</Link>
      <h1>{dialogue.title}</h1>
      <div className="bubble-he">
        <strong>{node.who}. </strong>
        {node.text}
      </div>
      {node.replies?.map((reply) => (
        <button
          key={reply.text}
          className="choice"
          type="button"
          onClick={() => {
            setNote(reply.note);
            setNodeId(reply.next);
          }}
        >
          {reply.text}
        </button>
      ))}
      {!node.replies && <p className="ok">Разговор на этой ветке закончился. Можно вернуться и попробовать другую фразу.</p>}
      {note && <p className="note">{note}</p>}
      <button
        className="btn secondary"
        type="button"
        onClick={() => {
          setNodeId(dialogue.start);
          setNote("");
        }}
      >
        Сначала
      </button>
    </div>
  );
}

function Plans() {
  const [step, setStep] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const beats = [
    {
      title: "Утро: парк с Мирой, потом рисунок, вечером кино.",
      q: "Ты уже рассказал этот план Нике. Что это за слова?",
      options: [
        ["Это точный договор на весь день", "План — намерение. День ещё может сдвинуться."],
        ["Это желание с маршрутом, не клятва погоды", "Да. План помогает идти и не обещает, что мир подчинится."],
      ],
    },
    {
      title: "Пошёл дождь. Парк мокрый.",
      q: "Что делаешь с первой частью дня?",
      options: [
        ["Сказать, что день испорчен целиком", "Дождь закрыл парк. Рисунок и кино ещё возможны."],
        ["Написать Мире: парк отменяется, приходи клеить корабль", "Ты меняешь кусок, не выбрасывая весь день."],
      ],
    },
    {
      title: "Маркеры высохли посреди корабля.",
      q: "Рисунок не такой, как в голове.",
      options: [
        ["Порвать лист", "Злость понятна. Корабль после этого точно не доживёт."],
        ["Дорисовать карандашом и сказать: это черновик", "Неидеальное можно оставить и продолжить иначе."],
      ],
    },
    {
      title: "Кино перенесли: зал закрыли.",
      q: "Вечер пустой.",
      options: [
        ["Обвинить родителей, что они обещали", "Они планировали. Зал закрылся не потому, что ты не важен."],
        ["Выбрать дома настолку и назвать, что ты расстроен", "Чувство на месте. Замена найдена."],
      ],
    },
  ];
  const beat = beats[step];
  if (!beat) {
    return (
      <div>
        <h1>День собран заново</h1>
        <ul>
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="rule">План — это маршрут, не обещание мира тебе подчиниться.</p>
        <Link className="btn" to="/trainers">
          К залам
        </Link>
      </div>
    );
  }
  return (
    <div>
      <Link to="/trainers">Все тренажёры</Link>
      <h1>День, который сдвинулся</h1>
      <p>{beat.title}</p>
      <h2>{beat.q}</h2>
      {beat.options.map(([text, why]) => (
        <button
          key={text}
          className="choice"
          type="button"
          onClick={() => {
            setLog((lines) => [...lines, why]);
            setStep((n) => n + 1);
          }}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Roles({ item }: { item?: string }) {
  const story = ROLES.find((r) => r.id === item);
  const [n, setN] = useState(0);
  if (!story) {
    return (
      <div>
        <Link to="/trainers">Все тренажёры</Link>
        <h1>Поменяйся ролями</h1>
        {ROLES.map((r) => (
          <Link key={r.id} className="card" to={`/trainers/roles/${r.id}`}>
            <h3>{r.title}</h3>
          </Link>
        ))}
      </div>
    );
  }
  const pov = story.povs[n];
  return (
    <div>
      <Link to="/trainers/roles">Все истории</Link>
      <h1>{story.title}</h1>
      <p className="muted">Сначала чужие мысли скрыты. Ты видишь только того, кто перед тобой.</p>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Character actor={pov.actor} emotion={pov.emotion} />
      </div>
      <h2>{pov.who}</h2>
      <p>{pov.text}</p>
      {n < story.povs.length - 1 ? (
        <button className="btn" type="button" onClick={() => setN((x) => x + 1)}>
          Посмотреть глазами другого
        </button>
      ) : (
        <div className="card">
          <h3>Что было на самом деле</h3>
          <p>{story.fact}</p>
          <p>В начале у тебя этих сведений не было. Поэтому первый вывод мог быть слишком большим.</p>
        </div>
      )}
    </div>
  );
}

const BUILD = {
  fact: ["Меня перебили", "Друг не пришёл", "Я проиграл"],
  feel: ["мне обидно", "я злюсь", "мне грустно"],
  maybe: ["возможно, он спешил", "возможно, он не услышал", "я пока не знаю почему"],
  act: ["я скажу об этом", "я попрошу минуту", "я спрошу, что случилось"],
};

function Builder() {
  const [pick, setPick] = useState({ fact: "", feel: "", maybe: "", act: "" });
  const ready = pick.fact && pick.feel && pick.maybe && pick.act;
  return (
    <div>
      <Link to="/trainers">Все тренажёры</Link>
      <h1>Конструктор решения</h1>
      <p>Собери фразу по шагам. Порядок уже задуман: факт, чувство, чужая неизвестность, действие.</p>
      {(
        [
          ["fact", "Что произошло"],
          ["feel", "Что я чувствую"],
          ["maybe", "Чего я не знаю"],
          ["act", "Что я сделаю"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <h2>{label}</h2>
          <div className="chips">
            {BUILD[key].map((text) => (
              <button key={text} className={`chip ${pick[key] === text ? "on" : ""}`} type="button" onClick={() => setPick((p) => ({ ...p, [key]: text }))}>
                {text}
              </button>
            ))}
          </div>
        </div>
      ))}
      {ready && (
        <div className="rule">
          <p>
            {pick.fact}. Мне {pick.feel}. {pick.maybe}. {pick.act}.
          </p>
        </div>
      )}
    </div>
  );
}

function Tones({ item }: { item?: string }) {
  const card = TONES.find((t) => t.id === item);
  const { progress } = useStore();
  const [n, setN] = useState<number | null>(null);
  if (!card) {
    return (
      <div>
        <Link to="/trainers">Все тренажёры</Link>
        <h1>Интонации</h1>
        {TONES.map((t) => (
          <Link key={t.id} className="card" to={`/trainers/tone/${t.id}`}>
            <h3>{t.phrase}</h3>
          </Link>
        ))}
      </div>
    );
  }
  return (
    <div>
      <Link to="/trainers/tone">Все фразы</Link>
      <h1>«{card.phrase}»</h1>
      <p>{card.context}</p>
      {card.tones.map((tone, index) => (
        <button
          key={tone.label}
          className={`choice ${n === index ? "on" : ""}`}
          type="button"
          onClick={() => {
            setN(index);
            if (progress.profile.speech && "speechSynthesis" in window) {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(card.phrase);
              u.lang = "ru-RU";
              u.pitch = tone.pitch;
              u.rate = tone.rate;
              window.speechSynthesis.speak(u);
            } else speak(card.phrase);
          }}
        >
          {tone.label}: {tone.meaning}
        </button>
      ))}
      {n !== null && <div className="card">{n === card.best ? card.note : `Тоже возможный голос. В этом контексте ближе другое. ${card.note}`}</div>}
    </div>
  );
}

export function PreviewComic({ scenario }: { scenario: Scenario }) {
  return <Comic scenario={scenario} index={0} />;
}
