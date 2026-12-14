import type { LocationId, MentorId, ModuleId } from "./types";

export interface ModuleInfo {
  id: ModuleId;
  title: string;
  location: LocationId;
  mentor: MentorId;
  blurb: string;
}

export interface LocationInfo {
  id: LocationId;
  title: string;
  blurb: string;
  mentor: MentorId;
  modules: ModuleId[];
}

export const MODULES: ModuleInfo[] = [
  {
    id: "emotions",
    title: "Мои эмоции",
    location: "academy",
    mentor: "dragon",
    blurb: "Что я чувствую и что с этим можно сделать.",
  },
  {
    id: "others",
    title: "Как понимать других",
    location: "detective",
    mentor: "owl",
    blurb: "Подсказки в лице и голосе — ещё не чужие мысли.",
  },
  {
    id: "school",
    title: "Школа и учителя",
    location: "school",
    mentor: "chiron",
    blurb: "Задания, оценки, замечания и свой голос.",
  },
  {
    id: "friendship",
    title: "Дружба",
    location: "park",
    mentor: "unicorn",
    blurb: "Приглашать, отказывать, чинить и отпускать.",
  },
  {
    id: "plans",
    title: "Планы и обещания",
    location: "lab",
    mentor: "phoenix",
    blurb: "Когда день пошёл иначе, чем ты ждал.",
  },
  {
    id: "mistakes",
    title: "Ошибки и проигрыши",
    location: "lab",
    mentor: "phoenix",
    blurb: "Неидеальный результат — ещё не конец дела.",
  },
  {
    id: "conflict",
    title: "Споры и справедливость",
    location: "tower",
    mentor: "sphinx",
    blurb: "Очередь, правила и спор без удара.",
  },
  {
    id: "humor",
    title: "Шутки и скрытый смысл",
    location: "theater",
    mentor: "anansi",
    blurb: "Когда слова значат не то, что в словаре.",
  },
  {
    id: "etiquette",
    title: "Разговоры и этикет",
    location: "school",
    mentor: "chiron",
    blurb: "Как говорить ясно и не отказываться от себя.",
  },
  {
    id: "boundaries",
    title: "Личные границы",
    location: "workshop",
    mentor: "griffin",
    blurb: "Тело, вещи, тайны и чужое «нет».",
  },
  {
    id: "bullying",
    title: "Травля и давление",
    location: "safety",
    mentor: "griffin",
    blurb: "Если обижают тебя или кого-то рядом.",
  },
  {
    id: "family",
    title: "Семья",
    location: "workshop",
    mentor: "unicorn",
    blurb: "Близкие, правила и разговор дома.",
  },
  {
    id: "honesty",
    title: "Честность и выбор",
    location: "tower",
    mentor: "sphinx",
    blurb: "Правда, чужое и ситуации без одного ответа.",
  },
  {
    id: "safety",
    title: "Безопасность",
    location: "safety",
    mentor: "griffin",
    blurb: "Потерялся, незнакомец, помощь и номер 112.",
  },
  {
    id: "digital",
    title: "Интернет",
    location: "safety",
    mentor: "anansi",
    blurb: "Чаты, пароли, фото и игровые покупки.",
  },
  {
    id: "context",
    title: "Место и момент",
    location: "theater",
    mentor: "owl",
    blurb: "Одно и то же действие в разных местах.",
  },
  {
    id: "teens",
    title: "Сам по себе",
    location: "station",
    mentor: "chiron",
    blurb: "Компания, деньги, дорога и своя цена.",
  },
];

export const LOCATIONS: LocationInfo[] = [
  {
    id: "academy",
    title: "Академия эмоций",
    blurb: "Здесь учатся замечать чувства, пока они ещё слова, а не буря.",
    mentor: "dragon",
    modules: ["emotions"],
  },
  {
    id: "detective",
    title: "Детективное агентство",
    blurb: "Собираем факты и отделяем их от догадок о чужих мыслях.",
    mentor: "owl",
    modules: ["others"],
  },
  {
    id: "school",
    title: "Школа общения",
    blurb: "Уроки, учителя и разговоры, в которых можно быть вежливым и честным.",
    mentor: "chiron",
    modules: ["school", "etiquette"],
  },
  {
    id: "park",
    title: "Парк дружбы",
    blurb: "Скамейки, игры и люди, с которыми хочется быть рядом.",
    mentor: "unicorn",
    modules: ["friendship"],
  },
  {
    id: "lab",
    title: "Лаборатория решений",
    blurb: "Планы ломаются. Ошибки случаются. Ищем, что делать дальше.",
    mentor: "phoenix",
    modules: ["plans", "mistakes"],
  },
  {
    id: "tower",
    title: "Башня справедливости",
    blurb: "Споры, правила и выборы, где правы могут быть двое.",
    mentor: "sphinx",
    modules: ["conflict", "honesty"],
  },
  {
    id: "theater",
    title: "Театр человеческих ситуаций",
    blurb: "Шутки, интонации и вопрос: здесь это уместно?",
    mentor: "anansi",
    modules: ["humor", "context"],
  },
  {
    id: "workshop",
    title: "Мастерская уверенности",
    blurb: "Границы, согласие и разговоры с самыми близкими.",
    mentor: "griffin",
    modules: ["boundaries", "family"],
  },
  {
    id: "safety",
    title: "Центр безопасности",
    blurb: "Когда важнее всего остаться целым и позвать взрослого.",
    mentor: "griffin",
    modules: ["bullying", "safety", "digital"],
  },
  {
    id: "station",
    title: "Космическая станция общения",
    blurb: "Дальние маршруты: город, деньги, компания и своя дорога.",
    mentor: "chiron",
    modules: ["teens"],
  },
];

export const MODULE_MAP = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<
  ModuleId,
  ModuleInfo
>;

export const LOCATION_MAP = Object.fromEntries(LOCATIONS.map((l) => [l.id, l])) as Record<
  LocationId,
  LocationInfo
>;

export interface MentorInfo {
  id: MentorId;
  name: string;
  role: string;
  line: string;
}

export const MENTORS: MentorInfo[] = [
  {
    id: "chiron",
    name: "Хирон",
    role: "учитель троп",
    line: "Я помогаю учиться. Учить — не значит приказывать.",
  },
  {
    id: "anansi",
    name: "Ананси",
    role: "сказочник смыслов",
    line: "Слова бывают с двойным дном. Давай посмотрим, какое сегодня.",
  },
  {
    id: "phoenix",
    name: "Феникс",
    role: "после ошибок",
    line: "Сломанное можно пересобрать. Не всегда сразу и не всегда так же.",
  },
  {
    id: "sphinx",
    name: "Сфинкс",
    role: "вопросы без одной отгадки",
    line: "Хорошая загадка иногда имеет два честных ответа.",
  },
  {
    id: "dragon",
    name: "Дракон",
    role: "большие чувства",
    line: "Огонь чувств не надо тушить. Надо знать, куда он смотрит.",
  },
  {
    id: "griffin",
    name: "Грифон",
    role: "смелость и границы",
    line: "Смелость — это ещё и умение сказать «нет» и позвать помощь.",
  },
  {
    id: "owl",
    name: "Сова",
    role: "наблюдение",
    line: "Сначала посмотрим, что видно. Мысли других людей нам не выдают.",
  },
  {
    id: "unicorn",
    name: "Единорог",
    role: "доброта без самостирания",
    line: "Быть добрым и беречь себя можно в одной и той же минуте.",
  },
];

export const MENTOR_MAP = Object.fromEntries(MENTORS.map((m) => [m.id, m])) as Record<
  MentorId,
  MentorInfo
>;
