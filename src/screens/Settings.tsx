import { useStore } from "../state/ProgressContext";

export function Settings() {
  const { progress, update, saveError } = useStore();
  const profile = progress.profile;
  return (
    <div>
      <h1>Настройки</h1>
      <label className="field">
        <span>Имя на главном экране</span>
        <input
          value={profile.name}
          maxLength={40}
          onChange={(e) => update((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))}
        />
      </label>
      <label className="card" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span>Голос для кнопки «слушать»</span>
        <input
          type="checkbox"
          checked={profile.speech}
          onChange={(e) => update((p) => ({ ...p, profile: { ...p.profile, speech: e.target.checked } }))}
        />
      </label>
      <label className="card" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span>Мягкое движение экранов</span>
        <input
          type="checkbox"
          checked={profile.motion}
          onChange={(e) => update((p) => ({ ...p, profile: { ...p.profile, motion: e.target.checked } }))}
        />
      </label>
      <p className="muted">Ничего не мигает само и не считает дни без тебя. Прогресс хранится на этом устройстве.</p>
      {saveError && <p className="warn">Не удалось записать прогресс. Пока вкладка открыта, он остаётся в памяти.</p>}
    </div>
  );
}
