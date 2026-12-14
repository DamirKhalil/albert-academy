import { Link } from "react-router-dom";

const LINKS = [
  ["/search", "Что делать, если…", "Короткие ответы и фразы"],
  ["/happened", "Со мной такое было", "Разобрать свой день"],
  ["/skills", "Суперспособности", "Карта навыков"],
  ["/trainers", "Тренажёры", "Лица, диалоги, планы"],
  ["/settings", "Настройки", "Голос, движение, имя"],
  ["/parent", "Для родителей", "Отдельный вход"],
];

export function More() {
  return (
    <div>
      <h1>Ещё</h1>
      <div className="sheet">
        {LINKS.map(([to, title, note]) => (
          <Link key={to} to={to}>
            <span>
              {title}
              <small style={{ display: "block", fontWeight: 600, color: "var(--muted)" }}>{note}</small>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
