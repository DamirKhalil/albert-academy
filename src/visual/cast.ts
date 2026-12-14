import type { ActorId, Emotion } from "../model/types";

export const ACTOR_NAME: Record<ActorId, string> = {
  albert: "Альберт",
  mira: "Мира",
  lev: "Лев",
  nika: "Ника",
  teacher: "Софья",
  mom: "Мама",
  dad: "Папа",
  timur: "Тимур",
  alina: "Алина",
  coach: "Марк",
  stranger: "Незнакомец",
  seller: "Продавец",
  kid: "Ребёнок",
  group: "Ребята",
};

export const EMOTION_NAME: Record<Emotion, string> = {
  calm: "спокойно",
  happy: "радость",
  sad: "грусть",
  angry: "злость",
  scared: "страх",
  surprised: "удивление",
  shy: "стеснение",
  proud: "гордость",
  confused: "непонятно",
  tired: "усталость",
  worried: "тревога",
  hurt: "обида",
  thinking: "думаю",
  kind: "тепло",
  silly: "смешно",
  ashamed: "стыд",
};

export interface Look {
  skin: string;
  hair: string;
  top: string;
  pants: string;
  shoe: string;
  hairKind: "short" | "puff" | "cap" | "bob" | "bun" | "long" | "beard" | "spikes" | "pony" | "hat";
}

export const LOOK: Record<ActorId, Look> = {
  albert: { skin: "#F3C7A5", hair: "#6B3E26", top: "#0F6E62", pants: "#243044", shoe: "#1C2430", hairKind: "short" },
  mira: { skin: "#C48A62", hair: "#241910", top: "#E3A322", pants: "#3E4C6A", shoe: "#1C2430", hairKind: "puff" },
  lev: { skin: "#F6D2B3", hair: "#C45C26", top: "#3E7A55", pants: "#2C3A4F", shoe: "#1C2430", hairKind: "cap" },
  nika: { skin: "#F3C7A5", hair: "#3A2A22", top: "#F3E6D4", pants: "#6C5B8A", shoe: "#C4492C", hairKind: "bob" },
  teacher: { skin: "#E7B898", hair: "#4A3728", top: "#5C4D82", pants: "#2C3A4F", shoe: "#1C2430", hairKind: "bun" },
  mom: { skin: "#F3C7A5", hair: "#5A3825", top: "#C46B5A", pants: "#3D4A5C", shoe: "#1C2430", hairKind: "long" },
  dad: { skin: "#E0A87A", hair: "#3A2A22", top: "#2F5D62", pants: "#243044", shoe: "#1C2430", hairKind: "beard" },
  timur: { skin: "#D7A574", hair: "#1C1A19", top: "#C4492C", pants: "#243044", shoe: "#1C2430", hairKind: "spikes" },
  alina: { skin: "#F6D7BE", hair: "#8A5A2B", top: "#7BA3C9", pants: "#3E4C6A", shoe: "#1C2430", hairKind: "pony" },
  coach: { skin: "#C48A62", hair: "#2A2118", top: "#E36B5A", pants: "#1C2430", shoe: "#F4F7F8", hairKind: "short" },
  stranger: { skin: "#E7B898", hair: "#5C5346", top: "#6E7C86", pants: "#3D4A5C", shoe: "#1C2430", hairKind: "hat" },
  seller: { skin: "#F3C7A5", hair: "#6B3E26", top: "#F7F1E6", pants: "#2C3A4F", shoe: "#1C2430", hairKind: "bun" },
  kid: { skin: "#F6D2B3", hair: "#3A2A22", top: "#7BA17D", pants: "#243044", shoe: "#1C2430", hairKind: "short" },
  group: { skin: "#E7B898", hair: "#4A3728", top: "#6C5B8A", pants: "#243044", shoe: "#1C2430", hairKind: "short" },
};
