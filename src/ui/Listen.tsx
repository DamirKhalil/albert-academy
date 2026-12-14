import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../state/ProgressContext";
import { canSpeak, speak, stopSpeak } from "./speech";

export function Listen({ text, lang = "ru" }: { text: string; lang?: "ru" | "es" | "ca" | "en" }) {
  const { progress, update } = useStore();
  const [ask, setAsk] = useState(false);
  if (!canSpeak()) return null;
  return (
    <div>
      <button
        className="text-btn"
        type="button"
        onClick={() => {
          if (!progress.profile.speech) {
            setAsk(true);
            return;
          }
          speak(text, lang);
        }}
      >
        Слушать
      </button>
      {ask && (
        <p className="note">
          Голос выключен.{" "}
          <button
            className="text-btn"
            type="button"
            onClick={() => {
              update((p) => ({ ...p, profile: { ...p.profile, speech: true } }));
              setAsk(false);
              speak(text, lang);
            }}
          >
            Включить
          </button>
        </p>
      )}
    </div>
  );
}

export function StopOnLeave() {
  return null;
}

export function useLeaveSound() {
  return () => stopSpeak();
}

export function BackHome({ to = "/home", label = "На главную" }: { to?: string; label?: string }) {
  return (
    <Link className="btn secondary" to={to} onClick={() => stopSpeak()}>
      {label}
    </Link>
  );
}
