import type { MentorId } from "../model/types";
import { MENTOR_MAP } from "../model/world";

export function MentorMark({ id, size = 72 }: { id: MentorId; size?: number }) {
  const mentor = MENTOR_MAP[id];
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} role="img" aria-label={mentor.name}>
      <circle cx="40" cy="40" r="36" fill="#FBF6EE" stroke="#E4D3BC" strokeWidth="2" />
      {id === "dragon" && (
        <g>
          <ellipse cx="40" cy="46" rx="18" ry="15" fill="#E07A3D" />
          <ellipse cx="40" cy="50" rx="10" ry="8" fill="#F6D7A8" />
          <path d="M28 36 q-2 -12 6 -8 M52 36 q2 -12 -6 -8" fill="#E3A322" />
          <circle cx="33" cy="44" r="2.1" fill="#1C2430" />
          <circle cx="47" cy="44" r="2.1" fill="#1C2430" />
          <path d="M34 54 q6 6 12 0" stroke="#1C2430" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      )}
      {id === "owl" && (
        <g>
          <ellipse cx="40" cy="44" rx="16" ry="18" fill="#8C7A5A" />
          <circle cx="33" cy="42" r="6" fill="#FBF6EE" />
          <circle cx="47" cy="42" r="6" fill="#FBF6EE" />
          <circle cx="33" cy="42" r="2.2" fill="#1C2430" />
          <circle cx="47" cy="42" r="2.2" fill="#1C2430" />
          <path d="M40 46 l-4 6 h8z" fill="#E3A322" />
        </g>
      )}
      {id === "phoenix" && (
        <g>
          <path d="M40 58 q-20 -10 -10 -28 q10 8 10 -16 q6 16 14 8 q2 20 -14 36z" fill="#E36B5A" />
          <path d="M30 30 q-16 -8 -8 -20 q10 10 8 4z" fill="#E3A322" />
          <circle cx="44" cy="40" r="2" fill="#1C2430" />
        </g>
      )}
      {id === "sphinx" && (
        <g>
          <path d="M18 58 q22 -8 44 0 l6 8 H16z" fill="#C9843A" />
          <circle cx="42" cy="36" r="12" fill="#E7B898" />
          <path d="M30 34 q12 -16 24 2" fill="#5C4D82" />
          <circle cx="38" cy="36" r="1.5" fill="#1C2430" />
          <circle cx="48" cy="36" r="1.5" fill="#1C2430" />
        </g>
      )}
      {id === "griffin" && (
        <g>
          <ellipse cx="40" cy="50" rx="16" ry="12" fill="#C9843A" />
          <circle cx="40" cy="34" r="12" fill="#E7B898" />
          <path d="M28 30 q12 -18 24 2" fill="#8C7A5A" />
          <path d="M34 38 h12" stroke="#E3A322" strokeWidth="2" />
          <circle cx="36" cy="34" r="1.6" fill="#1C2430" />
          <circle cx="46" cy="34" r="1.6" fill="#1C2430" />
        </g>
      )}
      {id === "unicorn" && (
        <g>
          <ellipse cx="38" cy="48" rx="16" ry="12" fill="#F7F1E6" stroke="#E4D3BC" />
          <path d="M48 28 l6 -16 4 14" fill="#E3A322" />
          <circle cx="34" cy="46" r="1.6" fill="#1C2430" />
          <path d="M22 44 q8 4 6 10" stroke="#7BA17D" strokeWidth="2" fill="none" />
        </g>
      )}
      {id === "anansi" && (
        <g>
          <circle cx="40" cy="42" r="14" fill="#E7B898" />
          <path d="M26 40 q14 -24 30 2" fill="#243044" />
          <circle cx="48" cy="28" r="4" fill="#E3A322" />
          <circle cx="34" cy="44" r="1.6" fill="#1C2430" />
          <circle cx="44" cy="44" r="1.6" fill="#1C2430" />
          <path d="M34 50 q6 4 12 0" stroke="#1C2430" fill="none" />
        </g>
      )}
      {id === "chiron" && (
        <g>
          <path d="M22 58 q18 -16 36 0 v10 H22z" fill="#2F6F62" />
          <circle cx="42" cy="34" r="12" fill="#E7B898" />
          <path d="M30 32 q12 -18 24 4" fill="#4A3728" />
          <circle cx="38" cy="34" r="1.5" fill="#1C2430" />
          <circle cx="48" cy="34" r="1.5" fill="#1C2430" />
          <path d="M52 56 q10 2 12 -6" stroke="#C9843A" strokeWidth="2" fill="none" />
        </g>
      )}
    </svg>
  );
}
