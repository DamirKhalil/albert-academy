import type { SceneId } from "../model/types";

export function SceneBackdrop({ scene }: { scene: SceneId }) {
  if (scene === "class") {
    return (
      <g>
        <rect width="360" height="250" fill="#F4E7CF" />
        <rect x="18" y="28" width="150" height="86" rx="8" fill="#2F6F62" />
        <path d="M36 78 h40 M36 92 h70 M100 70 h40" stroke="#F7F1E6" strokeWidth="3" />
        <rect x="210" y="120" width="120" height="12" rx="4" fill="#C9843A" />
        <rect x="228" y="132" width="10" height="40" fill="#A56B32" />
        <rect x="300" y="132" width="10" height="40" fill="#A56B32" />
      </g>
    );
  }
  if (scene === "park" || scene === "yard") {
    return (
      <g>
        <rect width="360" height="250" fill="#D7E7F2" />
        <circle cx="300" cy="48" r="26" fill="#F2C14E" />
        <ellipse cx="70" cy="210" rx="90" ry="28" fill="#7BA17D" />
        <ellipse cx="250" cy="214" rx="120" ry="30" fill="#3E7A55" />
        <rect x="46" y="120" width="12" height="70" fill="#6B3E26" />
        <circle cx="52" cy="108" r="28" fill="#2F6F4A" />
        <rect x="250" y="132" width="70" height="8" rx="3" fill="#8A5A2B" />
      </g>
    );
  }
  if (scene === "street" || scene === "bus") {
    return (
      <g>
        <rect width="360" height="250" fill="#E7EEF2" />
        <rect x="0" y="150" width="360" height="100" fill="#D9C7A6" />
        <rect x="16" y="70" width="70" height="90" fill="#C46B5A" />
        <rect x="100" y="48" width="80" height="112" fill="#5C4D82" />
        <rect x="196" y="80" width="64" height="80" fill="#E3A322" />
        <rect x="276" y="60" width="70" height="100" fill="#2F6F62" />
        {scene === "bus" && <rect x="40" y="120" width="200" height="70" rx="12" fill="#F4C56A" />}
      </g>
    );
  }
  if (scene === "shop" || scene === "cafe") {
    return (
      <g>
        <rect width="360" height="250" fill="#F7E6D4" />
        <rect x="20" y="40" width="140" height="90" fill="#FBF6EE" stroke="#E4D3BC" />
        <path d="M20 40 h140 l-16 24 H36z" fill="#E36B5A" />
        <rect x="210" y="130" width="110" height="14" rx="4" fill="#C9843A" />
        <circle cx="250" cy="150" r="6" fill="#6B3E26" />
        <circle cx="300" cy="150" r="6" fill="#6B3E26" />
      </g>
    );
  }
  if (scene === "bedroom") {
    return (
      <g>
        <rect width="360" height="250" fill="#E7E2F2" />
        <rect x="18" y="130" width="130" height="56" rx="10" fill="#FBF6EE" />
        <rect x="18" y="118" width="36" height="22" rx="8" fill="#C46B5A" />
        <rect x="230" y="40" width="90" height="70" rx="8" fill="#9EC4D6" />
        <circle cx="300" cy="36" r="8" fill="#F2C14E" />
      </g>
    );
  }
  if (scene === "sport") {
    return (
      <g>
        <rect width="360" height="160" fill="#D7E7F2" />
        <rect y="160" width="360" height="90" fill="#7BA17D" />
        <circle cx="180" cy="40" r="22" fill="#F2C14E" />
        <path d="M40 170 h280" stroke="#FBF6EE" strokeWidth="3" strokeDasharray="8 8" />
      </g>
    );
  }
  if (scene === "online") {
    return (
      <g>
        <rect width="360" height="250" fill="#E7EDF2" />
        <rect x="70" y="36" width="180" height="110" rx="10" fill="#243044" />
        <rect x="82" y="48" width="156" height="86" rx="4" fill="#9EC4D6" />
        <rect x="140" y="146" width="40" height="16" fill="#243044" />
        <rect x="110" y="162" width="100" height="8" rx="3" fill="#6E7C86" />
      </g>
    );
  }
  if (scene === "museum") {
    return (
      <g>
        <rect width="360" height="250" fill="#F3EBDD" />
        <rect x="40" y="40" width="80" height="100" fill="#FBF6EE" stroke="#C9843A" strokeWidth="4" />
        <rect x="150" y="28" width="70" height="112" fill="#FBF6EE" stroke="#5C4D82" strokeWidth="4" />
        <rect x="246" y="52" width="80" height="88" fill="#FBF6EE" stroke="#2F6F62" strokeWidth="4" />
      </g>
    );
  }
  if (scene === "hall") {
    return (
      <g>
        <rect width="360" height="250" fill="#F7F1E6" />
        <rect x="0" y="180" width="360" height="70" fill="#E4D3BC" />
        <rect x="20" y="70" width="46" height="110" rx="4" fill="#C46B5A" />
        <rect x="290" y="70" width="46" height="110" rx="4" fill="#2F6F62" />
        <path d="M20 70 h300" stroke="#E3A322" strokeWidth="8" />
      </g>
    );
  }
  return (
    <g>
      <rect width="360" height="250" fill="#F6E7D4" />
      <rect x="230" y="36" width="100" height="78" rx="8" fill="#9EC4D6" />
      <rect x="24" y="150" width="120" height="12" rx="4" fill="#C9843A" />
      <rect x="40" y="162" width="8" height="28" fill="#A56B32" />
      <rect x="110" y="162" width="8" height="28" fill="#A56B32" />
      <rect x="250" y="150" width="70" height="50" rx="6" fill="#5C4D82" />
    </g>
  );
}

export const SCENE_NAME: Record<SceneId, string> = {
  home: "Дома",
  class: "В классе",
  park: "В парке",
  street: "На улице",
  shop: "В магазине",
  bus: "В транспорте",
  bedroom: "В комнате",
  sport: "На тренировке",
  online: "В игре",
  museum: "В музее",
  cafe: "В кафе",
  yard: "Во дворе",
  hall: "В коридоре",
};
