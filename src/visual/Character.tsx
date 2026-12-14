import type { ActorId, Emotion } from "../model/types";
import { ACTOR_NAME, EMOTION_NAME, LOOK } from "./cast";

function Eyes({ emotion }: { emotion: Emotion }) {
  const down = emotion === "sad" || emotion === "hurt" || emotion === "ashamed";
  const wide = emotion === "scared" || emotion === "surprised";
  const shut = emotion === "happy" || emotion === "kind";
  const tired = emotion === "tired";
  const y = down ? 84 : 80;
  if (shut && emotion === "happy") {
    return (
      <g fill="none" stroke="#1C2430" strokeWidth="2.2" strokeLinecap="round">
        <path d="M62 80 q6 7 12 0" />
        <path d="M86 80 q6 7 12 0" />
      </g>
    );
  }
  if (emotion === "silly") {
    return (
      <g fill="#1C2430">
        <path d="M62 76 q6 8 12 0" stroke="#1C2430" strokeWidth="2" fill="none" />
        <circle cx="98" cy="80" r="3.2" />
      </g>
    );
  }
  const h = tired ? 2.2 : wide ? 4.4 : 3.4;
  return (
    <g fill="#1C2430">
      <ellipse cx="68" cy={y} rx="3.3" ry={h} />
      <ellipse cx="98" cy={y} rx="3.3" ry={h} />
      {!tired && <circle cx="69.2" cy={y - 1} r="1" fill="#fff" />}
      {!tired && <circle cx="99.2" cy={y - 1} r="1" fill="#fff" />}
    </g>
  );
}

function Brows({ emotion }: { emotion: Emotion }) {
  const angry = emotion === "angry";
  const worried = emotion === "worried" || emotion === "scared" || emotion === "hurt";
  const sad = emotion === "sad" || emotion === "ashamed";
  const up = emotion === "surprised" || emotion === "confused";
  return (
    <g fill="none" stroke="#1C2430" strokeWidth="2.1" strokeLinecap="round">
      <path d={angry ? "M60 64 l14 4" : sad || worried ? "M60 66 l14 -3" : up ? "M60 62 q7 -4 14 0" : "M60 65 q7 -2 14 0"} />
      <path
        d={
          angry
            ? "M86 68 l14 -4"
            : emotion === "confused"
              ? "M86 62 q7 -6 14 2"
              : sad || worried
                ? "M86 63 l14 3"
                : up
                  ? "M86 62 q7 -4 14 0"
                  : "M86 65 q7 -2 14 0"
        }
      />
    </g>
  );
}

function Mouth({ emotion }: { emotion: Emotion }) {
  if (emotion === "happy" || emotion === "proud" || emotion === "kind" || emotion === "silly") {
    return <path d="M70 90 q10 12 20 0" fill="none" stroke="#1C2430" strokeWidth="2.2" strokeLinecap="round" />;
  }
  if (emotion === "sad" || emotion === "hurt" || emotion === "ashamed") {
    return <path d="M72 96 q8 -8 16 0" fill="none" stroke="#1C2430" strokeWidth="2.2" strokeLinecap="round" />;
  }
  if (emotion === "angry") {
    return <path d="M72 92 h16" stroke="#1C2430" strokeWidth="2.4" strokeLinecap="round" />;
  }
  if (emotion === "scared" || emotion === "surprised") {
    return <ellipse cx="80" cy="94" rx="6" ry="7" fill="#1C2430" />;
  }
  if (emotion === "worried") {
    return <path d="M72 94 q8 -4 16 0" fill="none" stroke="#1C2430" strokeWidth="2.2" strokeLinecap="round" />;
  }
  return <path d="M72 92 q8 4 16 0" fill="none" stroke="#1C2430" strokeWidth="2.2" strokeLinecap="round" />;
}

function Hair({ kind, color }: { kind: string; color: string }) {
  if (kind === "puff") {
    return (
      <g fill={color}>
        <circle cx="50" cy="58" r="12" />
        <circle cx="110" cy="58" r="12" />
        <path d="M50 64 q30 -40 60 0 v-6 q-14 -16 -30 -8 q-16 -8 -30 14z" />
      </g>
    );
  }
  if (kind === "cap") {
    return (
      <g>
        <path d="M46 62 q34 -36 68 0 v6 H46z" fill="#3E7A55" />
        <path d="M42 66 h78 q-8 8 -16 8 H56 q-8 0 -14 -8z" fill="#2E5C40" />
        <path d="M56 46 q24 -14 46 6" fill="#C45C26" />
      </g>
    );
  }
  if (kind === "bob") {
    return <path d="M46 66 q6 -40 34 -36 q28 -2 34 36 l4 28 h-12 l-4 -24 q-10 6 -28 4 l-6 20 h-12z" fill={color} />;
  }
  if (kind === "bun") {
    return (
      <g fill={color}>
        <circle cx="80" cy="34" r="11" />
        <path d="M48 64 q32 -40 64 0 v4 H48z" />
      </g>
    );
  }
  if (kind === "long") {
    return <path d="M48 66 q10 -44 32 -40 q26 2 32 40 l8 52 h-14 l-8 -46 q-8 6 -26 4 l-8 42 h-14z" fill={color} />;
  }
  if (kind === "beard") {
    return (
      <g fill={color}>
        <path d="M50 64 q30 -36 60 0 v4 H50z" />
        <path d="M64 100 q16 16 32 0 q-6 6 -16 6 q-10 0 -16 -6z" />
      </g>
    );
  }
  if (kind === "spikes") {
    return <path d="M48 64 l8 -24 12 16 12 -28 12 28 12 -16 8 24 v4 H48z" fill={color} />;
  }
  if (kind === "pony") {
    return (
      <g fill={color}>
        <path d="M50 64 q30 -38 60 0 v4 H50z" />
        <path d="M98 52 q26 6 16 40 q-8 -8 -14 0z" />
      </g>
    );
  }
  if (kind === "hat") {
    return (
      <g>
        <path d="M44 62 h72 l-8 -6 H52z" fill="#3D4A5C" />
        <path d="M56 56 h48 v-14 q-24 -12 -48 0z" fill="#3D4A5C" />
        <path d="M52 62 q28 -30 56 0 v2 H52z" fill={color} />
      </g>
    );
  }
  return <path d="M50 64 q8 -34 30 -32 q24 0 30 32 v4 H50z" fill={color} />;
}

export function Character({
  actor,
  emotion,
  height = 220,
}: {
  actor: ActorId;
  emotion: Emotion;
  height?: number;
}) {
  const look = LOOK[actor];
  const arm =
    emotion === "angry"
      ? { l: "M52 128 Q28 150 46 168", r: "M108 128 Q132 150 114 168" }
      : emotion === "scared" || emotion === "ashamed"
        ? { l: "M54 128 Q46 150 58 162", r: "M106 128 Q114 150 102 162" }
        : emotion === "happy" || emotion === "proud"
          ? { l: "M52 126 Q34 110 48 96", r: "M108 128 Q128 154 116 170" }
          : emotion === "thinking"
            ? { l: "M52 128 Q40 146 62 150", r: "M108 128 Q124 150 112 166" }
            : { l: "M52 128 Q36 154 48 170", r: "M108 128 Q124 154 112 170" };
  return (
    <svg
      viewBox="0 0 160 230"
      height={height}
      role="img"
      aria-label={`${ACTOR_NAME[actor]}, ${EMOTION_NAME[emotion]}`}
    >
      <ellipse cx="80" cy="214" rx="36" ry="8" fill="rgba(28,36,48,0.13)" />
      <rect x="58" y="156" width="16" height="48" rx="8" fill={look.pants} />
      <rect x="86" y="156" width="16" height="48" rx="8" fill={look.pants} />
      <ellipse cx="66" cy="206" rx="13" ry="7" fill={look.shoe} />
      <ellipse cx="94" cy="206" rx="13" ry="7" fill={look.shoe} />
      <path d="M46 118 Q44 160 58 166 H102 Q116 160 114 118 Q102 104 80 104 Q58 104 46 118" fill={look.top} />
      <path d={arm.l} stroke={look.skin} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d={arm.r} stroke={look.skin} strokeWidth="11" fill="none" strokeLinecap="round" />
      <circle cx="80" cy="78" r="34" fill={look.skin} />
      <Hair kind={look.hairKind} color={look.hair} />
      {(emotion === "shy" || emotion === "ashamed" || emotion === "happy") && (
        <g fill="#E48B8B" opacity="0.55">
          <ellipse cx="58" cy="88" rx="6" ry="3.4" />
          <ellipse cx="102" cy="88" rx="6" ry="3.4" />
        </g>
      )}
      <Eyes emotion={emotion} />
      <Brows emotion={emotion} />
      <Mouth emotion={emotion} />
      {(emotion === "sad" || emotion === "hurt") && <path d="M112 88 q6 12 2 16" fill="none" stroke="#7EB6D6" strokeWidth="2.4" strokeLinecap="round" />}
      {actor === "teacher" && <circle cx="92" cy="78" r="10" fill="none" stroke="#1C2430" strokeWidth="1.4" />}
      {actor === "nika" && <path d="M48 112 h64 l-6 14 H54z" fill="#E36B5A" />}
    </svg>
  );
}
