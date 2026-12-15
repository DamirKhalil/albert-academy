import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../state/ProgressContext";
import albertArt from "../assets/academy/albert-orange.webp";

export function Welcome() {
  const { progress, update } = useStore();
  const [name, setName] = useState(progress.profile.name || "Альберт");
  const navigate = useNavigate();
  return (
    <div className="page" style={{ paddingTop: 28 }}>
      <div className="hero">
        <h1>Привет. Это город, где учатся понимать людей.</h1>
        <p>Истории, выборы и фразы, которые можно сказать вслух.</p>
      </div>
      <div className="card" style={{ display: "grid", justifyItems: "center" }}>
        <img className="welcome-art" src={albertArt} alt="Альберт" />
        <label className="field" style={{ width: "100%" }}>
          <span>Как к тебе обращаться?</span>
          <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        </label>
        <button
          className="btn"
          type="button"
          onClick={() => {
            const clean = name.trim() || "Альберт";
            update((p) => ({
              ...p,
              profile: { ...p.profile, name: clean, onboarded: true },
            }));
            navigate("/home");
          }}
        >
          Войти в город
        </button>
        <Link to="/parent" style={{ marginTop: 12 }}>
          Для родителей
        </Link>
      </div>
    </div>
  );
}
