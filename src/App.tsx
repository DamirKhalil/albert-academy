import { Component, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Shell } from "./shell/Shell";
import { useStore } from "./state/ProgressContext";
import { Welcome } from "./screens/Welcome";
import { Home } from "./screens/Home";
import { MapPage } from "./screens/Map";
import { Lesson } from "./screens/Lesson";
import { Skills } from "./screens/Skills";
import { Encyclopedia } from "./screens/Encyclopedia";
import { Happened } from "./screens/Happened";
import { Collection } from "./screens/Collection";
import { MentorChat } from "./screens/Mentor";
import { More } from "./screens/More";
import { Settings } from "./screens/Settings";
import { Parent } from "./screens/Parent";
import { Trainers } from "./screens/Trainers";
import { useEffect } from "react";

class Boundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError(): { error: boolean } {
    return { error: true };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="page">
          <h1>Что-то сбилось</h1>
          <p>Твои истории на устройстве не стёрты. Можно вернуться домой.</p>
          <a className="btn" href="#/home">
            На главную
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

function Gate({ children }: { children: ReactNode }) {
  const { progress } = useStore();
  const { pathname } = useLocation();
  const open = pathname === "/" || pathname.startsWith("/parent");
  if (!progress.profile.onboarded && !open) return <Navigate to="/" replace />;
  if (progress.profile.onboarded && pathname === "/") return <Navigate to="/home" replace />;
  return children;
}

function Pwa() {
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    import("virtual:pwa-register")
      .then(({ registerSW }) => registerSW({ immediate: true }))
      .catch(() => undefined);
  }, []);
  return null;
}

export function App() {
  return (
    <Boundary>
      <Pwa />
      <Gate>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route element={<Shell />}>
            <Route path="/home" element={<Home />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/map/:loc" element={<MapPage />} />
            <Route path="/lesson/:id" element={<Lesson />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/search" element={<Encyclopedia />} />
            <Route path="/happened" element={<Happened />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/mentor" element={<MentorChat />} />
            <Route path="/more" element={<More />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/parent" element={<Parent />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/trainers/:kind" element={<Trainers />} />
            <Route path="/trainers/:kind/:item" element={<Trainers />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Route>
        </Routes>
      </Gate>
    </Boundary>
  );
}
