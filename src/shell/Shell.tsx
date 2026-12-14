import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useStore } from "../state/ProgressContext";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Shell() {
  const { pathname } = useLocation();
  const { progress } = useStore();
  const focus = pathname.startsWith("/lesson");
  return (
    <div className={progress.profile.motion ? "motion" : ""}>
      <a className="skip" href="#main">
        К содержанию
      </a>
      {!focus && (
        <header className="topbar">
          <div className="brand">
            Альберт
            <small>Искусство понимать людей</small>
          </div>
          <NavLink className="text-btn" to="/settings">
            Настройки
          </NavLink>
        </header>
      )}
      <main id="main" className="page">
        <Outlet />
      </main>
      {!focus && (
        <nav className="nav" aria-label="Разделы">
          <NavLink to="/home" className={({ isActive }) => (isActive ? "on" : "")}>
            <Icon d="M4 11 L12 4 L20 11 V20 H4 Z" />
            Дом
          </NavLink>
          <NavLink to="/map" className={({ isActive }) => (isActive ? "on" : "")}>
            <Icon d="M12 21 s7 -6 7 -11 a7 7 0 1 0 -14 0 c0 5 7 11 7 11z M12 10 v0" />
            Карта
          </NavLink>
          <NavLink to="/mentor" className={({ isActive }) => (isActive ? "on" : "")}>
            <Icon d="M5 16 c2 -8 12 -8 14 0 M8 10 h8 M9 14 h6" />
            Наставник
          </NavLink>
          <NavLink to="/collection" className={({ isActive }) => (isActive ? "on" : "")}>
            <Icon d="M5 6 h10 v12 H5 z M15 8 h4 v12 H9" />
            Моё
          </NavLink>
          <NavLink to="/more" className={({ isActive }) => (isActive ? "on" : "")}>
            <Icon d="M5 8 h14 M5 12 h14 M5 16 h14" />
            Ещё
          </NavLink>
        </nav>
      )}
    </div>
  );
}
