import { sc, type ScInput } from "../model/author";
import type { Emotion, ModuleId, Scenario, SceneId } from "../model/types";

export interface DraftSeed {
  text: string;
  module?: ModuleId;
}

function sceneOf(text: string): SceneId {
  if (/школ|учител|урок|класс/.test(text)) return "class";
  if (/игр(а|е|у) онлайн|чат|телефон|интернет/.test(text)) return "online";
  if (/парк|двор|площад/.test(text)) return "park";
  if (/магазин|касс/.test(text)) return "shop";
  if (/автобус|метро|останов/.test(text)) return "bus";
  if (/трениров|спорт|секц/.test(text)) return "sport";
  return "home";
}

function emotionOf(text: string): Emotion {
  if (/зл|крич|бес/.test(text)) return "angry";
  if (/страш|боюсь/.test(text)) return "scared";
  if (/стыд/.test(text)) return "ashamed";
  if (/обид|груст|плач|расстро/.test(text)) return "sad";
  if (/завид/.test(text)) return "hurt";
  return "worried";
}

function moduleOf(text: string): ModuleId {
  if (/учител|урок|оценк|школ/.test(text)) return "school";
  if (/друг/.test(text)) return "friendship";
  if (/сестр|брат|родител|мама|папа/.test(text)) return "family";
  if (/интернет|чат|игр/.test(text)) return "digital";
  if (/страш|потеря|незнаком/.test(text)) return "safety";
  if (/справедл|очеред|спор/.test(text)) return "conflict";
  return "emotions";
}

export function draftFromText(seed: DraftSeed): Scenario {
  const text = seed.text.trim().slice(0, 600);
  const scene = sceneOf(text);
  const emotion = emotionOf(text);
  const module = seed.module || moduleOf(text);
  const short = text || "Случилось что-то важное, и чувства ещё не улеглись.";
  const input: ScInput = {
    id: `custom-${Date.now().toString(36)}`,
    module,
    title: short.length > 48 ? `${short.slice(0, 46)}…` : short,
    age: "9-10",
    level: 1,
    skill: module === "school" ? "school-talk" : module === "friendship" ? "friendship-flex" : "name-feelings",
    goal: "Разобрать свою ситуацию: факты, чувства и несколько возможных шагов.",
    mentor: "chiron",
    scene,
    keys: ["своё", "случилось"],
    kind: "story",
    custom: true,
    frames: [
      { a: "albert", e: emotion, c: "Это история из твоей жизни. Мы не додумываем то, чего не знаем." },
      { a: "albert", e: emotion, c: short },
      { a: "mom", e: "kind", b: "albert", be: emotion, c: "Рядом есть человек, который может выслушать.", s: "Расскажи, что случилось." },
      { a: "albert", e: "thinking", c: "Можно остановиться и выбрать следующий шаг, а не первый порыв." },
    ],
    knowQ: "Что здесь точно известно, а что мы только предполагаем?",
    know: [
      { k: "fact", t: "Ситуация важна для тебя, раз ты о ней рассказываешь." },
      { k: "fact", t: "Чувство уже есть, даже если слова ещё путаются." },
      { k: "guess", t: "Другой человек точно хотел сделать тебе плохо." },
      { k: "guess", t: "Есть только один правильный следующий шаг." },
    ],
    knowNote: "Пока мы знаем твой рассказ. Мысли других людей нужно уточнять, а не угадывать.",
    feelQ: "Что ты мог чувствовать? Можно отметить несколько.",
    people: [{ n: "Ты", ok: [emotion, "confused"], also: ["sad", "angry"] }],
    feelNote: "Несколько чувств сразу — обычная история, не путаница.",
    moves: [
      {
        s: "impulse",
        q: "risky",
        t: "Сразу обвинить или хлопнуть дверью",
        o: "Становится громко. Тебе могли услышать, но причина так и осталась неясной, а чинить разговор труднее.",
        m: "Порыв понятен. Посмотрим, какую цену он берёт.",
      },
      {
        s: "avoid",
        q: "mixed",
        t: "Промолчать и унести это в себя",
        o: "Снаружи тихо. Внутри история крутится дальше, и никто не знает, что тебе нужна помощь.",
        m: "Пауза бывает нужна. Совсем без слов людям трудно догадаться.",
      },
      {
        s: "talk",
        q: "helpful",
        t: "Назвать чувство и один факт",
        o: "Собеседник хотя бы знает, что произошло с тобой. Он может не согласиться, и это ещё не конец разговора.",
        m: "Факт плюс чувство — ясная дверь в разговор.",
      },
      {
        s: "help",
        q: "helpful",
        t: "Попросить взрослого побыть рядом и помочь разложить ситуацию",
        o: "Ты не отдаёшь решение навсегда. Ты берёшь свидетеля, если одному слишком густо.",
        m: "Звать помощь — это тоже самостоятельный шаг.",
      },
    ],
    phrases: [
      {
        ru: "Мне важно рассказать, что случилось. Мне было неприятно.",
        es: "Necesito contar lo que ha pasado. Me ha sentado mal.",
        ca: "Necessito explicar què ha passat. M'ha sabut greu.",
        en: "I need to say what happened. It felt bad to me.",
      },
    ],
    rule: "Сначала назови, что случилось и что ты чувствуешь. Чужие мысли пока оставь как вопрос, а не как факт.",
    drillQ: "Похожий день: план сорвался, и ты расстроен. Что ближе к ясному шагу?",
    drill: [
      { q: "risky", t: "Решить, что тебя больше никто не уважает", w: "Это слишком большой вывод из одного эпизода." },
      { q: "helpful", t: "Сказать, что ты расстроен, и спросить, что случилось на самом деле", w: "Ты бережёшь чувство и оставляешь место для фактов." },
      { q: "mixed", t: "Сделать вид, что тебе всё равно", w: "Иногда так спокойнее снаружи. Позже всё равно полезно назвать чувство хотя бы себе." },
    ],
  };
  return sc(input);
}

export function reviewHappened(input: {
  what: string;
  feeling: Emotion[];
  did: string;
  next: string;
}, stories: Scenario[]) {
  const blob = `${input.what} ${input.did} ${input.next}`.toLowerCase();
  const scenario = stories.find((s) => s.kind === "story" && s.keys.some((k) => blob.includes(k)));
  const feelingLine = input.feeling.length ? "Чувство, которое ты назвал, можно не отменять." : "Чувство можно назвать, даже если оно смешанное.";
  return {
    explanations: [
      feelingLine,
      "У другого человека могла быть своя причина. Мы её не видим, пока не спросим.",
      scenario ? `Похожая тема в академии: «${scenario.title}».` : "Похожей готовой истории может не быть — твоя всё равно важна.",
    ],
    alternatives: [
      input.next.trim() || "В следующий раз назвать чувство и один факт.",
      "Спросить: «Я правильно понял, что произошло?»",
      "Если небезопасно, отойти и сказать взрослому.",
    ],
    phrase: "Мне было так: я почувствовал это и хочу понять, что случилось.",
    scenarioId: scenario?.id,
    adult: /страш|удар|угро|секрет|незнаком|один/.test(blob)
      ? "Если было страшно, больно или тебя просили молчать — расскажи об этом взрослому."
      : undefined,
  };
}
